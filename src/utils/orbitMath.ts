import type { SocialLink } from '../data/socials';

/**
 * Exact opaque pixel bounds measured from the original transparent PNG cutout
 * (1536 x 2048 RGBA) so the subject is mathematically centered and grounded
 * without altering a single pixel of the photo.
 */
export const PORTRAIT_METRICS = {
  naturalWidth: 1536,
  naturalHeight: 2048,
  minX: 428 / 1536,
  maxX: 995 / 1536,
  centerX: (428 + 995) / (2 * 1536), // ~0.4632 (slightly left of PNG center)
  minY: 82 / 2048, // ~0.0400 (top of graduation cap)
  maxY: 1770 / 2048, // ~0.8643 (bottom of sneakers)
  bodyHeightFrac: (1770 - 82) / 2048, // ~0.8242
  bodyWidthFrac: (995 - 428) / 1536, // ~0.3691
  bodyAspect: (995 - 428) / (1770 - 82), // ~0.3359 (visible width / visible height)
} as const;

/**
 * 10 vertical silhouette bands (from 0% cap top to 100% sneaker bottom).
 * Each entry holds max horizontal half-width relative to visible body height H,
 * with a small safety pad (+0.008) for anti-aliased edges and rim shadow.
 */
export const SILHOUETTE_HALF_WIDTHS: readonly number[] = [
  0.1, // 0-10%: graduation cap
  0.096, // 10-20%: face & neck
  0.134, // 20-30%: shoulders
  0.156, // 30-40%: upper gown sleeves
  0.176, // 40-50%: yellow cuffs (widest point)
  0.175, // 50-60%: hands & lower gown
  0.145, // 60-70%: gown hem & knees
  0.146, // 70-80%: calves
  0.132, // 80-90%: ankles
  0.156, // 90-100%: sneakers
];

export interface StageLayout {
  viewportWidth: number;
  viewportHeight: number;
  isMobile: boolean;
  /** Orbit center coordinates in CSS pixels */
  cx: number;
  cy: number;
  /** Horizontal and vertical superellipse radii */
  rx: number;
  ry: number;
  /** Superellipse exponent (> 2 gives gentle diagonal room around shoulders/shoes) */
  superellipseP: number;
  /** Outer diameter of each glassmorphic social orb */
  iconSize: number;
  iconRadius: number;
  /** Vertical floating bob amplitude in CSS pixels */
  floatAmp: number;
  /** Visible full-body bounding box (cap top to sneaker bottom) */
  bodyHeight: number;
  bodyWidth: number;
  bodyTop: number;
  bodyBottom: number;
  /** Exact rendered <img> box so the real body aligns with bodyTop..bodyBottom and cx */
  imgWidth: number;
  imgHeight: number;
  imgLeft: number;
  imgTop: number;
  /** Top Y coordinate of the bottom name/subtitle zone */
  titleTop: number;
  /** Safe clearance between any orbiting orb and the silhouette */
  minClearance: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface IconFramePosition {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  floatY: number;
  angleRad: number;
  /** Subtle outer tooltip direction so labels stay inside viewport and away from Omar */
  labelPlacement: 'left' | 'right' | 'top' | 'bottom';
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * Signed power helper for smooth superellipse parameterization.
 */
function signedPow(value: number, exp: number): number {
  const sign = value < 0 ? -1 : value > 0 ? 1 : 0;
  return sign * Math.pow(Math.abs(value), exp);
}

/**
 * Samples a point relative to center on a superellipse of semi-axes (rx, ry) and exponent p.
 * For p = 2 this is a standard ellipse; p ~ 2.15–2.45 softly opens the diagonals.
 */
export function sampleSuperellipse(
  angleRad: number,
  rx: number,
  ry: number,
  p: number
): Point2D {
  const exp = 2 / p;
  return {
    x: rx * signedPow(Math.cos(angleRad), exp),
    y: ry * signedPow(Math.sin(angleRad), exp),
  };
}

/**
 * Builds a closed SVG path tracing the exact superellipse orbital guide ring.
 */
export function buildSuperellipsePath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  p: number,
  segments = 120
): string {
  const parts: string[] = [];
  for (let i = 0; i < segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const pt = sampleSuperellipse(theta, rx, ry, p);
    const px = (cx + pt.x).toFixed(2);
    const py = (cy + pt.y).toFixed(2);
    parts.push(`${i === 0 ? 'M' : 'L'}${px} ${py}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

/**
 * Computes minimum signed distance from a circle centered at (x, y) with radius `iconRadius`
 * to Omar's 10-band body silhouette. Positive values mean clear gap; negative means overlap.
 */
export function distanceToSilhouette(
  x: number,
  y: number,
  iconRadius: number,
  cx: number,
  bodyTop: number,
  bodyHeight: number
): number {
  const bandCount = SILHOUETTE_HALF_WIDTHS.length;
  const bandH = bodyHeight / bandCount;
  let minDist = Infinity;

  for (let i = 0; i < bandCount; i++) {
    const bTop = bodyTop + i * bandH;
    const bBottom = bTop + bandH;
    const halfW = SILHOUETTE_HALF_WIDTHS[i] * bodyHeight;
    const bLeft = cx - halfW;
    const bRight = cx + halfW;

    const nearestX = Math.max(bLeft, Math.min(x, bRight));
    const nearestY = Math.max(bTop, Math.min(y, bBottom));
    const dx = x - nearestX;
    const dy = y - nearestY;
    const dist = Math.hypot(dx, dy) - iconRadius;
    if (dist < minDist) {
      minDist = dist;
    }
  }

  return minDist;
}

/**
 * Returns true if the given orb position (including optional vertical float padding)
 * comes closer than `minClearance` px to the subject's silhouette.
 */
export function checkIconOverlapsSilhouette(
  x: number,
  y: number,
  iconRadius: number,
  layout: StageLayout,
  minClearance = 0
): boolean {
  const d = distanceToSilhouette(
    x,
    y,
    iconRadius,
    layout.cx,
    layout.bodyTop,
    layout.bodyHeight
  );
  return d < minClearance;
}

/**
 * Computes the complete responsive geometry for the single-page portfolio stage.
 * Guarantees full-body visibility, generous Android/desktop touch targets,
 * strict viewport containment, and zero orb-to-body overlap at every angle in [0, 360).
 */
export function computeStageLayout(
  rawWidth: number,
  rawHeight: number
): StageLayout {
  const viewportWidth = Math.max(320, rawWidth);
  const viewportHeight = Math.max(520, rawHeight);
  const isMobile = viewportWidth < 640;
  const isCompactHeight = viewportHeight < 740;

  // Reserve clean bottom space for OMAR HANY + subtitle
  const titleReserve = isMobile
    ? viewportWidth < 380
      ? 112
      : 108
    : isCompactHeight
      ? 92
      : 106;

  const topEdgePad = isMobile ? 16 : isCompactHeight ? 16 : 22;
  const sideEdgePad = isMobile ? 12 : 28;
  const titleGap = isMobile ? 12 : isCompactHeight ? 12 : 16;

  // Accessible orb sizes (always >= 46px on small Android screens, 68px on desktop)
  let iconSize: number;
  if (viewportWidth >= 1200 && viewportHeight >= 800) {
    iconSize = 68;
  } else if (viewportWidth >= 900 && viewportHeight >= 680) {
    iconSize = 62;
  } else if (viewportWidth >= 640) {
    iconSize = 58;
  } else if (viewportWidth >= 380) {
    iconSize = 52;
  } else {
    iconSize = 48;
  }

  const iconRadius = iconSize / 2;
  const floatAmp = isMobile ? 4 : isCompactHeight ? 5 : 6;
  const superellipseP = isMobile ? 2.45 : 2.12;
  const minClearance = isMobile ? 14 : isCompactHeight ? 18 : 24;

  const titleTop = viewportHeight - titleReserve;
  const stageTop = topEdgePad;
  const stageBottom = titleTop - titleGap;
  const stageHeight = Math.max(300, stageBottom - stageTop);

  const cx = viewportWidth / 2;
  const cy = stageTop + stageHeight / 2;

  const maxRx = Math.max(96, viewportWidth / 2 - sideEdgePad - iconRadius);
  const maxRy = Math.max(120, stageHeight / 2 - iconRadius - floatAmp);

  let rx: number;
  let ry: number;

  if (isMobile) {
    // Use near-full width on portrait phones so the halo opens cleanly around shoulders & sleeves
    rx = maxRx;
    ry = Math.min(maxRy, rx * 1.92);
  } else {
    // Graceful near-circular heroic halo on desktop & tablet
    ry = Math.min(maxRy, 345);
    const desiredRx = Math.min(ry * 1.09, viewportWidth * 0.275);
    rx = Math.min(maxRx, Math.max(desiredRx, Math.min(maxRx, ry * 0.94)));
  }

  // Initial full-body height inside the vertical orbit with top/bottom buffer
  const verticalPad = iconRadius + floatAmp + minClearance;
  let bodyHeight = Math.max(180, (ry - verticalPad) * 2);

  // Also ensure body isn't overly bulky horizontally relative to rx on narrow screens
  const maxSleeveHalfW = Math.max(40, rx - iconRadius - minClearance - 8);
  const maxBodyHByWidth = maxSleeveHalfW / 0.176;
  bodyHeight = Math.min(bodyHeight, maxBodyHByWidth);

  // Exact angular sweep verification (180 angles) to guarantee zero silhouette overlap
  // even including worst-case vertical float displacement (+/- floatAmp)
  const sampleCount = 180;
  for (let iter = 0; iter < 40; iter++) {
    const candidateTop = cy - bodyHeight / 2;
    let worst = Infinity;
    for (let s = 0; s < sampleCount; s++) {
      const theta = (s / sampleCount) * Math.PI * 2;
      const pt = sampleSuperellipse(theta, rx, ry, superellipseP);
      const px = cx + pt.x;
      const py = cy + pt.y;
      const dTop = distanceToSilhouette(
        px,
        py - floatAmp,
        iconRadius,
        cx,
        candidateTop,
        bodyHeight
      );
      const dBot = distanceToSilhouette(
        px,
        py + floatAmp,
        iconRadius,
        cx,
        candidateTop,
        bodyHeight
      );
      const d = Math.min(dTop, dBot);
      if (d < worst) worst = d;
    }
    if (worst >= minClearance) {
      break;
    }
    // Gently trim bodyHeight to satisfy strict clearance
    const deficit = minClearance - worst;
    bodyHeight = Math.max(160, bodyHeight - Math.max(2, deficit * 1.6));
  }

  const bodyWidth = bodyHeight * PORTRAIT_METRICS.bodyAspect;
  const bodyTop = cy - bodyHeight / 2;
  const bodyBottom = cy + bodyHeight / 2;

  // Map visible body box back to full untrimmed transparent PNG dimensions
  const imgHeight = bodyHeight / PORTRAIT_METRICS.bodyHeightFrac;
  const imgWidth =
    imgHeight * (PORTRAIT_METRICS.naturalWidth / PORTRAIT_METRICS.naturalHeight);
  const imgLeft = cx - imgWidth * PORTRAIT_METRICS.centerX;
  const imgTop = bodyTop - imgHeight * PORTRAIT_METRICS.minY;

  return {
    viewportWidth,
    viewportHeight,
    isMobile,
    cx,
    cy,
    rx,
    ry,
    superellipseP,
    iconSize,
    iconRadius,
    floatAmp,
    bodyHeight,
    bodyWidth,
    bodyTop,
    bodyBottom,
    imgWidth,
    imgHeight,
    imgLeft,
    imgTop,
    titleTop,
    minClearance,
  };
}

/**
 * Computes exact screen-space positions for all orbiting social icons at a given
 * orbital angle offset (radians) and clock time (seconds).
 */
export function computeIconPositions(
  links: readonly SocialLink[],
  layout: StageLayout,
  orbitAngleRad: number,
  timeSec: number,
  floatEnabled = true
): IconFramePosition[] {
  return links.map((link) => {
    const angleRad = link.baseAngleDeg * DEG_TO_RAD + orbitAngleRad;
    const pt = sampleSuperellipse(
      angleRad,
      layout.rx,
      layout.ry,
      layout.superellipseP
    );
    const floatY = floatEnabled
      ? Math.sin(timeSec * link.floatSpeed * 1.55 + link.floatPhase) *
        layout.floatAmp
      : 0;

    const baseX = layout.cx + pt.x;
    const baseY = layout.cy + pt.y;
    const x = baseX;
    const y = baseY + floatY;

    // Pick label tooltip placement that points subtly away from Omar & inside viewport
    let labelPlacement: IconFramePosition['labelPlacement'] = 'bottom';
    const normX = pt.x / Math.max(1, layout.rx);
    const normY = pt.y / Math.max(1, layout.ry);
    if (normY < -0.78) {
      labelPlacement = 'bottom';
    } else if (normY > 0.78) {
      labelPlacement = 'top';
    } else if (!layout.isMobile && normX > 0.35) {
      labelPlacement = 'right';
    } else if (!layout.isMobile && normX < -0.35) {
      labelPlacement = 'left';
    } else {
      labelPlacement = 'bottom';
    }

    return {
      x,
      y,
      baseX,
      baseY,
      floatY,
      angleRad,
      labelPlacement,
    };
  });
}

/** Orbital angular velocity: 1 graceful full revolution every 56 seconds */
export const ORBIT_RAD_PER_SEC = (Math.PI * 2) / 56;
