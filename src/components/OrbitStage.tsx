import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  PORTFOLIO_NAME,
  PORTFOLIO_ROLES,
  PORTRAIT_SRC,
  SOCIAL_LINKS,
} from '../data/socials';
import type { SocialId } from '../data/socials';
import {
  ORBIT_RAD_PER_SEC,
  buildSuperellipsePath,
  computeIconPositions,
  computeStageLayout,
} from '../utils/orbitMath';
import { SocialIcon } from './SocialIcons';

interface OrbitStageProps {
  /** 0 = pure black, 1 = ambient lights + binary, 2 = portrait fade in, 3 = orbit icons stagger in, 4 = name & subtitle */
  introStage: number;
  reducedMotion: boolean;
}

interface RippleState {
  id: SocialId;
  key: number;
}

export function OrbitStage({ introStage, reducedMotion }: OrbitStageProps) {
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const [activeId, setActiveId] = useState<SocialId | null>(null);
  const [imgError, setImgError] = useState(false);
  const [ripple, setRipple] = useState<RippleState | null>(null);

  // Refs updated inside requestAnimationFrame without triggering React re-renders
  const orbRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tetherRef = useRef<SVGLineElement | null>(null);
  const activeIdRef = useRef<SocialId | null>(null);
  const orbitAngleRef = useRef(0);
  const speedFactorRef = useRef(1);
  const introStageRef = useRef(introStage);
  const layoutRef = useRef(computeStageLayout(viewport.w, viewport.h));
  const labelPlacementRef = useRef<Record<string, string>>({});

  const layout = useMemo(
    () => computeStageLayout(viewport.w, viewport.h),
    [viewport.w, viewport.h]
  );

  useEffect(() => {
    layoutRef.current = layout;
  }, [layout]);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    introStageRef.current = introStage;
  }, [introStage]);

  // Responsive viewport listener
  useEffect(() => {
    const handleResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // ESC clears keyboard focus / active tooltip cleanly
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  // SVG paths for the concentric glowing orbital guide rings
  const ringPaths = useMemo(() => {
    const { cx, cy, rx, ry, superellipseP } = layout;
    const outerOffset = layout.isMobile ? 15 : 26;
    const innerOffset = layout.isMobile ? 20 : 32;
    return {
      main: buildSuperellipsePath(cx, cy, rx, ry, superellipseP, 128),
      outer: buildSuperellipsePath(
        cx,
        cy,
        rx + outerOffset,
        ry + outerOffset,
        superellipseP,
        128
      ),
      inner: buildSuperellipsePath(
        cx,
        cy,
        Math.max(40, rx - innerOffset),
        Math.max(40, ry - innerOffset),
        superellipseP,
        96
      ),
    };
  }, [layout]);

  // Initial static frame positions (used on SSR/first render and reduced-motion)
  const initialPositions = useMemo(
    () => computeIconPositions(SOCIAL_LINKS, layout, 0, 0, false),
    [layout]
  );

  // Smooth 60fps orbital & floating animation via direct DOM transform updates
  useEffect(() => {
    const applyPositions = (angleRad: number, timeSec: number, allowFloat: boolean) => {
      const currentLayout = layoutRef.current;
      const positions = computeIconPositions(
        SOCIAL_LINKS,
        currentLayout,
        angleRad,
        timeSec,
        allowFloat
      );
      const currentActive = activeIdRef.current;
      let activePos: (typeof positions)[number] | null = null;

      for (let i = 0; i < SOCIAL_LINKS.length; i++) {
        const el = orbRefs.current[i];
        const pos = positions[i];
        if (el && pos) {
          const tx = pos.x - currentLayout.iconRadius;
          const ty = pos.y - currentLayout.iconRadius;
          el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
          if (labelPlacementRef.current[SOCIAL_LINKS[i].id] !== pos.labelPlacement) {
            labelPlacementRef.current[SOCIAL_LINKS[i].id] = pos.labelPlacement;
            el.dataset.labelPos = pos.labelPlacement;
          }
        }
        if (SOCIAL_LINKS[i].id === currentActive) {
          activePos = pos;
        }
      }

      const tether = tetherRef.current;
      if (tether) {
        if (activePos) {
          const dx = activePos.x - currentLayout.cx;
          const dy = activePos.y - currentLayout.cy;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const startRatio = Math.min(0.72, (currentLayout.bodyWidth * 0.72) / dist);
          tether.setAttribute(
            'x1',
            (currentLayout.cx + dx * startRatio).toFixed(1)
          );
          tether.setAttribute(
            'y1',
            (currentLayout.cy + dy * startRatio).toFixed(1)
          );
          tether.setAttribute(
            'x2',
            (activePos.x - (dx / dist) * (currentLayout.iconRadius + 4)).toFixed(1)
          );
          tether.setAttribute(
            'y2',
            (activePos.y - (dy / dist) * (currentLayout.iconRadius + 4)).toFixed(1)
          );
          tether.style.opacity = '0.55';
        } else {
          tether.style.opacity = '0';
        }
      }
    };

    // Place orbs accurately immediately after layout changes
    applyPositions(orbitAngleRef.current, 0, false);

    if (reducedMotion) {
      return;
    }

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let hidden = false;

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) last = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (hidden) return;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      elapsed += dt;

      // Smoothly pause orbit while a visitor hovers or focuses any social icon
      const shouldMove = introStageRef.current >= 3 && activeIdRef.current === null;
      const targetFactor = shouldMove ? 1 : 0;
      speedFactorRef.current +=
        (targetFactor - speedFactorRef.current) * Math.min(1, dt * 5.5);

      orbitAngleRef.current =
        (orbitAngleRef.current + ORBIT_RAD_PER_SEC * speedFactorRef.current * dt) %
        (Math.PI * 2);

      applyPositions(orbitAngleRef.current, elapsed, true);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.cancelAnimationFrame(rafId);
    };
  }, [layout, reducedMotion]);

  const triggerRipple = (id: SocialId) => {
    const key = Date.now();
    setRipple({ id, key });
    window.setTimeout(() => {
      setRipple((prev) => (prev && prev.key === key ? null : prev));
    }, 540);
  };

  const lightVisible = introStage >= 1;
  const portraitVisible = introStage >= 2;
  const iconsVisible = introStage >= 3;
  const titleVisible = introStage >= 4;

  const svgIconSize = Math.round(layout.iconSize * 0.47);
  const floorWidth = Math.max(132, layout.bodyWidth * 1.42);
  const floorHeight = Math.max(22, floorWidth * 0.165);
  const auraSize = Math.max(260, layout.bodyHeight * 0.96);

  return (
    <section
      aria-label="Omar Hany Interactive Portfolio"
      className="relative z-10 h-full w-full overflow-hidden select-none"
    >
      {/* Stage 1: Layered electric blue & violet volumetric backlights behind Omar */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-out ${
          lightVisible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Soft outer vignette preserving pure black depth while letting outer binary rain breathe */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 84% 82% at 50% 45%, transparent 48%, rgba(0,0,0,0.62) 100%)',
          }}
        />

        {/* Electric blue left volumetric halo */}
        <div
          className="aura-breathe absolute rounded-full blur-3xl"
          style={{
            width: `${auraSize}px`,
            height: `${auraSize * 1.08}px`,
            left: `${layout.cx - auraSize * 0.68}px`,
            top: `${layout.cy - auraSize * 0.56}px`,
            background:
              'radial-gradient(circle, rgba(37, 99, 235, 0.36) 0%, rgba(14, 165, 233, 0.16) 40%, rgba(0, 0, 0, 0) 72%)',
          }}
        />

        {/* Cyber violet right volumetric halo */}
        <div
          className="aura-breathe-slow absolute rounded-full blur-3xl"
          style={{
            width: `${auraSize}px`,
            height: `${auraSize * 1.08}px`,
            left: `${layout.cx - auraSize * 0.32}px`,
            top: `${layout.cy - auraSize * 0.52}px`,
            background:
              'radial-gradient(circle, rgba(139, 92, 246, 0.35) 0%, rgba(124, 58, 237, 0.15) 42%, rgba(0, 0, 0, 0) 72%)',
          }}
        />

        {/* Softly feathered vertical elliptical rim backlight (zero hard rectangle edges) */}
        <div
          className="absolute rounded-full blur-3xl"
          style={{
            width: `${layout.bodyWidth * 2.25}px`,
            height: `${layout.bodyHeight * 1.08}px`,
            left: `${layout.cx - layout.bodyWidth * 1.125}px`,
            top: `${layout.bodyTop - layout.bodyHeight * 0.04}px`,
            background:
              'radial-gradient(ellipse 50% 50% at 50% 46%, rgba(96, 165, 250, 0.28) 0%, rgba(139, 92, 246, 0.18) 42%, rgba(0, 0, 0, 0) 74%)',
          }}
        />
      </div>

      {/* Holographic perspective floor plinth right beneath Omar's sneakers */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute transition-all duration-1000 ease-out ${
          lightVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
        style={{
          width: `${floorWidth * 1.4}px`,
          height: `${floorHeight * 2.25}px`,
          left: `${layout.cx - floorWidth * 0.7}px`,
          top: `${layout.bodyBottom - floorHeight * 1.02}px`,
        }}
      >
        <div
          className="floor-holo-pulse h-full w-full rounded-full blur-md"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(56, 189, 248, 0.36) 0%, rgba(139, 92, 246, 0.24) 45%, rgba(0, 0, 0, 0) 74%)',
          }}
        />
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 320 80"
          fill="none"
          className="absolute inset-0 overflow-visible"
        >
          <defs>
            <linearGradient id="floor-ring-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.14" />
              <stop offset="32%" stopColor="#38BDF8" stopOpacity="0.78" />
              <stop offset="68%" stopColor="#A855F7" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.14" />
            </linearGradient>
            <radialGradient id="shoe-shadow-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.78" />
              <stop offset="58%" stopColor="#000000" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse
            cx="160"
            cy="40"
            rx="114"
            ry="16.5"
            stroke="url(#floor-ring-grad)"
            strokeWidth="1.35"
          />
          <ellipse
            cx="160"
            cy="40"
            rx="140"
            ry="22"
            stroke="url(#floor-ring-grad)"
            strokeOpacity="0.42"
            strokeWidth="0.9"
            strokeDasharray="6 8"
          />
          {/* Soft feathered contact shadow directly beneath sneakers */}
          <ellipse cx="160" cy="40" rx="88" ry="12" fill="url(#shoe-shadow-grad)" />
        </svg>
      </div>

      {/* Concentric glowing orbital track SVG rings */}
      <svg
        aria-hidden="true"
        width={layout.viewportWidth}
        height={layout.viewportHeight}
        viewBox={`0 0 ${layout.viewportWidth} ${layout.viewportHeight}`}
        fill="none"
        className={`pointer-events-none absolute inset-0 z-10 transition-all duration-1000 ease-out ${
          iconsVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
        style={{
          transformOrigin: `${layout.cx}px ${layout.cy}px`,
        }}
      >
        <defs>
          <linearGradient id="orbit-main-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.52" />
            <stop offset="35%" stopColor="#60A5FA" stopOpacity="0.2" />
            <stop offset="68%" stopColor="#A855F7" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.24" />
          </linearGradient>
          <linearGradient id="orbit-outer-grad" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id="tether-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Outer dashed accent track */}
        <path
          d={ringPaths.outer}
          stroke="url(#orbit-outer-grad)"
          strokeWidth="1"
          strokeDasharray="4 16"
          className="orbit-dash-spin"
        />

        {/* Primary luminous orbital path that all 6 social orbs travel along */}
        <path
          d={ringPaths.main}
          stroke="url(#orbit-main-grad)"
          strokeWidth="1.25"
        />

        {/* Subtle inner structural halo */}
        <path
          d={ringPaths.inner}
          stroke="rgba(125, 211, 252, 0.11)"
          strokeWidth="0.9"
          strokeDasharray="2 10"
        />

        {/* Dynamic soft laser tether illuminating only when hovering/focusing an icon */}
        <line
          ref={tetherRef}
          x1={layout.cx}
          y1={layout.cy}
          x2={layout.cx}
          y2={layout.cy}
          stroke="url(#tether-grad)"
          strokeWidth="1"
          strokeDasharray="3 5"
          style={{ opacity: 0, transition: 'opacity 180ms ease-out' }}
        />
      </svg>

      {/* Stage 2: Exact original full-body portrait cutout of Omar Hany, dead-center */}
      <div
        data-testid="portrait-container"
        className={`pointer-events-none absolute z-20 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          portraitVisible
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-[0.94] translate-y-4'
        }`}
        style={{
          left: `${layout.imgLeft}px`,
          top: `${layout.imgTop}px`,
          width: `${layout.imgWidth}px`,
          height: `${layout.imgHeight}px`,
          transformOrigin: '50% 60%',
        }}
      >
        {imgError ? (
          <div
            className="mx-auto flex h-full w-[45%] items-center justify-center rounded-3xl border border-sky-400/25 bg-gradient-to-b from-blue-950/60 via-slate-950/80 to-violet-950/60 text-center"
            role="img"
            aria-label="Omar Hany portrait fallback"
          >
            <span className="font-display text-xl font-bold tracking-[0.2em] text-sky-100">
              OH
            </span>
          </div>
        ) : (
          <img
            src={PORTRAIT_SRC}
            alt="Omar Hany standing full-body portrait"
            referrerPolicy="no-referrer"
            draggable={false}
            decoding="async"
            fetchPriority="high"
            onError={() => setImgError(true)}
            className="portrait-rim-light h-full w-full object-contain select-none"
          />
        )}
      </div>

      {/* Stage 3: 6 Orbiting Glassmorphic Social Media Links */}
      <nav
        aria-label="Social media accounts"
        data-testid="social-orbit-nav"
        className="pointer-events-none absolute inset-0 z-30"
      >
        {SOCIAL_LINKS.map((link, idx) => {
          const startPos = initialPositions[idx];
          const isActive = activeId === link.id;
          const isRippling = ripple?.id === link.id;
          const orbVars = {
            '--orb-border': link.borderHex,
            '--orb-glow': link.glowRgba,
            '--orb-glow-soft': link.glowSoftRgba,
            '--orb-tint': link.tintRgba,
          } as CSSProperties;

          const staggerMs = reducedMotion ? 0 : link.revealOrder * 120;

          return (
            <div
              key={link.id}
              ref={(el) => {
                orbRefs.current[idx] = el;
              }}
              data-testid={`orbit-orb-${link.id}`}
              data-label-pos={startPos.labelPlacement}
              data-active={isActive ? 'true' : 'false'}
              className="orb-wrapper pointer-events-auto absolute top-0 left-0 will-change-transform"
              style={{
                width: `${layout.iconSize}px`,
                height: `${layout.iconSize}px`,
                transform: `translate3d(${(startPos.x - layout.iconRadius).toFixed(2)}px, ${(startPos.y - layout.iconRadius).toFixed(2)}px, 0)`,
              }}
            >
              {/* Inner wrapper dedicated solely to one-by-one staggered entrance animation */}
              <div
                className={`relative h-full w-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  iconsVisible
                    ? 'opacity-100 scale-100'
                    : 'opacity-0 scale-50'
                }`}
                style={{ transitionDelay: `${staggerMs}ms` }}
              >
                <a
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noopener noreferrer' : undefined}
                  aria-label={link.name}
                  title={`${link.name} (${link.handle})`}
                  style={orbVars}
                  onPointerEnter={() => setActiveId(link.id)}
                  onPointerLeave={() =>
                    setActiveId((prev) => (prev === link.id ? null : prev))
                  }
                  onMouseEnter={() => setActiveId(link.id)}
                  onMouseLeave={() =>
                    setActiveId((prev) => (prev === link.id ? null : prev))
                  }
                  onFocus={() => setActiveId(link.id)}
                  onBlur={() =>
                    setActiveId((prev) => (prev === link.id ? null : prev))
                  }
                  onClick={() => triggerRipple(link.id)}
                  className="cyber-glass-orb h-full w-full cursor-pointer"
                >
                  <SocialIcon id={link.id} size={svgIconSize} />

                  {/* Expanding neon ripple on click/tap */}
                  {isRippling && (
                    <span
                      key={ripple.key}
                      aria-hidden="true"
                      className="orb-ripple"
                      style={orbVars}
                    />
                  )}
                </a>

                {/* Clean unboxed floating platform label on hover/focus */}
                <span aria-hidden="true" className="orb-tooltip">
                  <span className="block text-[13px] font-semibold tracking-wide text-white">
                    {link.name}
                  </span>
                  {!layout.isMobile && (
                    <span className="block text-[11px] font-normal tracking-normal text-sky-200/85">
                      {link.handle}
                    </span>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </nav>

      {/* Stage 4: Futuristic Brand Name & Role Line anchored cleanly below the orbit */}
      <header
        data-testid="identity-header"
        className={`pointer-events-none absolute right-0 left-0 z-30 flex flex-col items-center justify-center px-3 text-center transition-all duration-900 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          titleVisible
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-3.5'
        }`}
        style={{
          top: `${layout.titleTop}px`,
          bottom: 'max(10px, env(safe-area-inset-bottom))',
        }}
      >
        <h1 className="cyber-headline whitespace-nowrap text-[clamp(1.5rem,3.4vw,2.65rem)] leading-none font-extrabold tracking-[0.15em] sm:tracking-[0.22em]">
          {PORTFOLIO_NAME}
        </h1>

        <div
          aria-hidden="true"
          className="my-2 h-px w-24 sm:w-40"
          style={{
            background:
              'linear-gradient(90deg, rgba(56,189,248,0) 0%, rgba(56,189,248,0.82) 34%, rgba(168,85,247,0.82) 66%, rgba(168,85,247,0) 100%)',
          }}
        />

        <p className="flex max-w-[96vw] flex-wrap items-center justify-center gap-y-0.5 text-[11.5px] leading-snug font-medium tracking-[0.03em] text-slate-200/92 sm:text-[14px] sm:tracking-[0.045em] md:text-[15px]">
          <span className="whitespace-nowrap">{PORTFOLIO_ROLES[0]}</span>
          <span aria-hidden="true" className="mx-1.5 text-sky-400/85 sm:mx-2.5">
            {' | '}
          </span>
          <span className="whitespace-nowrap">{PORTFOLIO_ROLES[1]}</span>
          <span aria-hidden="true" className="mx-1.5 text-violet-400/85 sm:mx-2.5">
            {' | '}
          </span>
          <span className="whitespace-nowrap">{PORTFOLIO_ROLES[2]}</span>
        </p>
      </header>
    </section>
  );
}
