import { useEffect, useRef } from 'react';

interface CyberBackgroundProps {
  visible: boolean;
  reducedMotion: boolean;
}

interface BinaryColumn {
  xFrac: number;
  y: number;
  speed: number;
  fontSize: number;
  length: number;
  isViolet: boolean;
  opacity: number;
  seed: number;
  bits: string[];
  flipTimer: number;
}

interface LightLine {
  x1Frac: number;
  y1Frac: number;
  angle: number;
  length: number;
  speed: number;
  phase: number;
  isViolet: boolean;
  opacity: number;
}

interface Particle {
  xFrac: number;
  yFrac: number;
  radius: number;
  vx: number;
  vy: number;
  phase: number;
  hue: 'cyan' | 'violet' | 'white';
  alpha: number;
}

/**
 * Full-viewport HTML5 canvas rendering pure black cyberpunk space with:
 * - Animated Binary (0 and 1) columns in electric blue & violet (softly attenuated near center)
 * - Sleek luminous diagonal light lines & subtle perspective horizon lines
 * - Rising micro-particles with soft twinkle
 */
export function CyberBackground({
  visible,
  reducedMotion,
}: CyberBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Deterministic-feel seeded PRNG so first paint always looks curated and balanced
    let s = 42069;
    const rand = () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };

    const makeColumns = (w: number, h: number): BinaryColumn[] => {
      const count = w < 640 ? 24 : w < 1024 ? 38 : 54;
      const cols: BinaryColumn[] = [];
      for (let i = 0; i < count; i++) {
        const xFrac = (i + 0.5) / count + (rand() - 0.5) * (0.45 / count);
        const fontSize = w < 640 ? 11 + Math.floor(rand() * 3) : 12 + Math.floor(rand() * 5);
        const length = 8 + Math.floor(rand() * 12);
        const bits: string[] = [];
        for (let b = 0; b < length; b++) {
          bits.push(rand() > 0.5 ? '1' : '0');
        }
        // Keep left hemisphere leaning electric blue, right leaning violet
        const isViolet = xFrac > 0.5 ? rand() < 0.74 : rand() < 0.26;
        cols.push({
          xFrac,
          y: rand() * (h + length * fontSize * 1.45) - length * fontSize,
          speed: 26 + rand() * 44,
          fontSize,
          length,
          isViolet,
          opacity: 0.24 + rand() * 0.28,
          seed: rand() * 100,
          bits,
          flipTimer: rand() * 0.6,
        });
      }
      return cols;
    };

    const makeLightLines = (w: number): LightLine[] => {
      const count = w < 640 ? 10 : 18;
      const lines: LightLine[] = [];
      for (let i = 0; i < count; i++) {
        const isLeft = i % 2 === 0;
        lines.push({
          x1Frac: isLeft ? rand() * 0.44 : 0.56 + rand() * 0.44,
          y1Frac: 0.08 + rand() * 0.78,
          angle: isLeft ? -0.34 + (rand() - 0.5) * 0.24 : 0.34 + (rand() - 0.5) * 0.24,
          length: (w < 640 ? 110 : 210) + rand() * (w < 640 ? 120 : 280),
          speed: 0.09 + rand() * 0.14,
          phase: rand() * Math.PI * 2,
          isViolet: !isLeft,
          opacity: 0.16 + rand() * 0.22,
        });
      }
      return lines;
    };

    const makeParticles = (w: number): Particle[] => {
      const count = w < 640 ? 44 : 78;
      const list: Particle[] = [];
      for (let i = 0; i < count; i++) {
        const r = rand();
        list.push({
          xFrac: rand(),
          yFrac: rand(),
          radius: 0.85 + rand() * 1.75,
          vx: (rand() - 0.5) * 0.008,
          vy: -(0.01 + rand() * 0.022),
          phase: rand() * Math.PI * 2,
          hue: r < 0.46 ? 'cyan' : r < 0.86 ? 'violet' : 'white',
          alpha: 0.3 + rand() * 0.55,
        });
      }
      return list;
    };

    let columns = makeColumns(width, height);
    let lightLines = makeLightLines(width);
    let particles = makeParticles(width);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = makeColumns(width, height);
      lightLines = makeLightLines(width);
      particles = makeParticles(width);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawFrame = (dt: number, elapsed: number) => {
      // Pure pitch-black base
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.46;

      // Subtle perspective cyber-floor grid lines in lower band
      const horizonY = height * 0.72;
      ctx.save();
      ctx.lineWidth = 1;
      const hRows = 6;
      for (let r = 0; r < hRows; r++) {
        const t = r / (hRows - 1);
        const y = horizonY + Math.pow(t, 1.65) * (height - horizonY);
        const alpha = (1 - Math.abs(t - 0.35)) * 0.145;
        const grad = ctx.createLinearGradient(0, y, width, y);
        grad.addColorStop(0, 'rgba(37, 99, 235, 0)');
        grad.addColorStop(0.22, `rgba(56, 189, 248, ${alpha})`);
        grad.addColorStop(0.5, `rgba(139, 92, 246, ${alpha * 1.25})`);
        grad.addColorStop(0.78, `rgba(139, 92, 246, ${alpha})`);
        grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Radiating perspective meridian lines
      const vCount = width < 640 ? 7 : 13;
      const half = Math.floor(vCount / 2);
      for (let i = -half; i <= half; i++) {
        const spread = i / Math.max(1, half);
        const topX = cx + spread * width * 0.14;
        const botX = cx + spread * width * 0.85;
        const grad = ctx.createLinearGradient(topX, horizonY, botX, height);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(
          0.45,
          spread < 0
            ? 'rgba(56, 189, 248, 0.115)'
            : 'rgba(139, 92, 246, 0.115)'
        );
        grad.addColorStop(1, 'rgba(139, 92, 246, 0)');
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(botX, height);
        ctx.stroke();
      }
      ctx.restore();

      // Animated Binary (0 and 1) columns
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        if (!reducedMotion) {
          col.y += col.speed * dt;
          col.flipTimer += dt;
          if (col.flipTimer > 0.42) {
            col.flipTimer = 0;
            const idx = Math.floor(
              Math.abs(Math.sin(elapsed * 3.1 + col.seed)) * col.bits.length
            );
            col.bits[idx] = col.bits[idx] === '1' ? '0' : '1';
          }
          const span = col.length * col.fontSize * 1.45;
          if (col.y - span > height) {
            col.y = -col.fontSize * 2;
          }
        }

        const x = col.xFrac * width;
        // Softly attenuate binary digits right behind Omar's face & body for maximum portrait clarity
        const normDx = (x - cx) / (width < 640 ? width * 0.34 : 210);
        const centerFade = Math.min(1, 0.22 + Math.pow(Math.abs(normDx), 1.6) * 0.78);

        ctx.font = `400 ${col.fontSize}px "JetBrains Mono", ui-monospace, monospace`;
        const step = col.fontSize * 1.42;

        for (let b = 0; b < col.length; b++) {
          const charY = col.y - b * step;
          if (charY < -20 || charY > height + 20) continue;

          const tailFade = 1 - b / col.length;
          // Fade softly toward bottom edge so title stays ultra crisp
          const edgeFade =
            charY > height - 135
              ? Math.max(0.15, (height - charY) / 135)
              : charY < 48
                ? Math.max(0.2, charY / 48)
                : 1;

          const alpha =
            col.opacity * tailFade * centerFade * edgeFade * (b === 0 ? 1.85 : 1);

          if (b === 0) {
            ctx.fillStyle = col.isViolet
              ? `rgba(221, 194, 255, ${Math.min(0.82, alpha)})`
              : `rgba(196, 238, 255, ${Math.min(0.82, alpha)})`;
          } else {
            ctx.fillStyle = col.isViolet
              ? `rgba(154, 108, 255, ${alpha})`
              : `rgba(56, 189, 248, ${alpha})`;
          }
          ctx.fillText(col.bits[b], x, charY);
        }
      }
      ctx.restore();

      // Sleek floating luminous diagonal light lines
      ctx.save();
      ctx.lineWidth = 1.3;
      for (let i = 0; i < lightLines.length; i++) {
        const ln = lightLines[i];
        const drift = reducedMotion
          ? 0
          : Math.sin(elapsed * ln.speed * 4 + ln.phase) * 32;
        const pulse = reducedMotion
          ? 0.85
          : 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(elapsed * ln.speed * 6 + ln.phase));
        const x1 = ln.x1Frac * width + Math.cos(ln.angle) * drift;
        const y1 = ln.y1Frac * height + Math.sin(ln.angle) * drift;
        const x2 = x1 + Math.cos(ln.angle) * ln.length;
        const y2 = y1 + Math.sin(ln.angle) * ln.length;

        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        const rgb = ln.isViolet ? '168, 85, 247' : '56, 189, 248';
        grad.addColorStop(0, `rgba(${rgb}, 0)`);
        grad.addColorStop(0.5, `rgba(${rgb}, ${ln.opacity * pulse})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();

      // Subtle rising micro-particles
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        if (!reducedMotion) {
          pt.xFrac += pt.vx * dt;
          pt.yFrac += pt.vy * dt;
          if (pt.yFrac < -0.02) {
            pt.yFrac = 1.02;
            pt.xFrac = (pt.xFrac + 0.37) % 1;
          }
          if (pt.xFrac < -0.02) pt.xFrac = 1.02;
          if (pt.xFrac > 1.02) pt.xFrac = -0.02;
        }
        const px = pt.xFrac * width;
        const py = pt.yFrac * height;
        const distCenter = Math.hypot((px - cx) / 220, (py - cy) / 280);
        const twinkle = reducedMotion
          ? 0.75
          : 0.5 + 0.5 * Math.sin(elapsed * 2.1 + pt.phase);
        const a = pt.alpha * twinkle * (distCenter < 0.7 ? 0.35 : 1);

        if (pt.hue === 'cyan') {
          ctx.fillStyle = `rgba(56, 189, 248, ${a})`;
        } else if (pt.hue === 'violet') {
          ctx.fillStyle = `rgba(167, 139, 250, ${a})`;
        } else {
          ctx.fillStyle = `rgba(226, 232, 240, ${a * 0.85})`;
        }
        ctx.beginPath();
        ctx.arc(px, py, pt.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let paused = false;

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        lastTime = performance.now();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Paint initial frame immediately
    drawFrame(0, 0);

    if (!reducedMotion) {
      const tick = (now: number) => {
        rafId = window.requestAnimationFrame(tick);
        if (paused) return;
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        elapsed += dt;
        drawFrame(dt, elapsed);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="cyber-background-canvas"
      aria-hidden="true"
      className={`fixed inset-0 z-0 h-full w-full pointer-events-none transition-opacity duration-1000 ease-out ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
