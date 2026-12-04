export type SocialId =
  | 'whatsapp'
  | 'snapchat'
  | 'tiktok'
  | 'facebook'
  | 'instagram'
  | 'gmail';

export interface SocialLink {
  id: SocialId;
  name: string;
  handle: string;
  href: string;
  external: boolean;
  /** Initial angular position on the orbital ring (in degrees, 0 = right, -90 = top) */
  baseAngleDeg: number;
  /** Independent vertical float phase offset in radians */
  floatPhase: number;
  /** Independent vertical float frequency multiplier */
  floatSpeed: number;
  /** Stagger index for the one-by-one intro reveal */
  revealOrder: number;
  /** Subtle neon hover & click accent variables */
  borderHex: string;
  glowRgba: string;
  glowSoftRgba: string;
  tintRgba: string;
}

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@omarhany896',
    href: 'https://www.instagram.com/omarhany896?jplx=MWxpb2k4end4czIzbA==',
    external: true,
    baseAngleDeg: -120,
    floatPhase: 0.4,
    floatSpeed: 1.08,
    revealOrder: 0,
    borderHex: 'rgba(236, 72, 153, 0.92)',
    glowRgba: 'rgba(221, 42, 123, 0.62)',
    glowSoftRgba: 'rgba(139, 92, 246, 0.42)',
    tintRgba: 'rgba(221, 42, 123, 0.2)',
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@omarhany093',
    href: 'https://www.tiktok.com/@omarhany093',
    external: true,
    baseAngleDeg: -60,
    floatPhase: 1.5,
    floatSpeed: 0.94,
    revealOrder: 1,
    borderHex: 'rgba(37, 244, 238, 0.92)',
    glowRgba: 'rgba(37, 244, 238, 0.58)',
    glowSoftRgba: 'rgba(254, 44, 85, 0.36)',
    tintRgba: 'rgba(37, 244, 238, 0.18)',
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    handle: 'omar_hany113',
    href: 'https://www.snapchat.com/add/omar_hany113?share_id=Wr-M0j0mDwU&locale=ar-EG',
    external: true,
    baseAngleDeg: 0,
    floatPhase: 2.6,
    floatSpeed: 1.15,
    revealOrder: 2,
    borderHex: 'rgba(255, 252, 0, 0.88)',
    glowRgba: 'rgba(255, 240, 40, 0.52)',
    glowSoftRgba: 'rgba(139, 92, 246, 0.34)',
    tintRgba: 'rgba(255, 252, 0, 0.14)',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'Omar Hany',
    href: 'https://www.facebook.com/share/1CqbDfG8Gm/',
    external: true,
    baseAngleDeg: 60,
    floatPhase: 3.8,
    floatSpeed: 1.0,
    revealOrder: 3,
    borderHex: 'rgba(59, 130, 246, 0.95)',
    glowRgba: 'rgba(24, 119, 242, 0.64)',
    glowSoftRgba: 'rgba(56, 189, 248, 0.38)',
    tintRgba: 'rgba(24, 119, 242, 0.22)',
  },
  {
    id: 'gmail',
    name: 'Gmail',
    handle: 'ohany6108@gmail.com',
    href: 'mailto:ohany6108@gmail.com',
    external: false,
    baseAngleDeg: 120,
    floatPhase: 4.9,
    floatSpeed: 0.9,
    revealOrder: 4,
    borderHex: 'rgba(248, 113, 113, 0.9)',
    glowRgba: 'rgba(234, 67, 53, 0.56)',
    glowSoftRgba: 'rgba(66, 133, 244, 0.36)',
    tintRgba: 'rgba(234, 67, 53, 0.18)',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    handle: '+20 103 956 6868',
    href: 'https://wa.me/201039566868',
    external: true,
    baseAngleDeg: 180,
    floatPhase: 5.7,
    floatSpeed: 1.12,
    revealOrder: 5,
    borderHex: 'rgba(37, 211, 102, 0.92)',
    glowRgba: 'rgba(37, 211, 102, 0.58)',
    glowSoftRgba: 'rgba(56, 189, 248, 0.32)',
    tintRgba: 'rgba(37, 211, 102, 0.18)',
  },
] as const;

export const PORTRAIT_SRC = '/assets/aistudio/Picsart_26-12-04_20-52-19-367_bccea1eb.png';
export const PORTFOLIO_NAME = 'OMAR HANY';
export const PORTFOLIO_ROLES = [
  'Creative Designer',
  'Video Editor',
  'Programming Enthusiast',
] as const;
