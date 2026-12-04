import type { SocialId } from '../data/socials';

interface SocialIconProps {
  id: SocialId;
  size: number;
}

/**
 * Official recognizable vector marks for each of the 6 platforms.
 * Crisp single-viewBox SVGs balanced for optical weight inside circular glass orbs.
 */
export function SocialIcon({ id, size }: SocialIconProps) {
  switch (id) {
    case 'whatsapp':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none drop-shadow-[0_0_8px_rgba(37,211,102,0.5)]"
        >
          <path
            d="M16.003 3.2C8.944 3.2 3.2 8.943 3.2 16c0 2.256.59 4.46 1.71 6.401L3.09 29.05l6.812-1.787A12.74 12.74 0 0 0 16.003 28.8C23.06 28.8 28.8 23.057 28.8 16S23.06 3.2 16.003 3.2Z"
            fill="#25D366"
          />
          <path
            d="M16.003 5.36c-5.868 0-10.643 4.774-10.643 10.64 0 2.012.565 3.972 1.635 5.665l.254.403-1.08 3.943 4.045-1.06.389.231a10.59 10.59 0 0 0 5.4 1.478c5.867 0 10.64-4.773 10.64-10.64 0-5.868-4.773-10.66-10.64-10.66Z"
            fill="#25D366"
          />
          <path
            d="M12.805 10.22c-.24-.533-.492-.544-.72-.553-.187-.008-.4-.007-.613-.007a1.18 1.18 0 0 0-.853.4c-.293.32-1.12 1.094-1.12 2.668s1.147 3.095 1.307 3.308c.16.214 2.214 3.548 5.468 4.83 2.705 1.066 3.255.854 3.842.8.587-.053 1.894-.774 2.16-1.52.267-.748.267-1.388.187-1.522-.08-.133-.293-.213-.613-.373s-1.894-.934-2.187-1.04c-.293-.107-.507-.16-.72.16-.214.32-.827 1.04-1.014 1.254-.187.213-.373.24-.693.08-.32-.16-1.352-.498-2.575-1.588-.952-.849-1.594-1.897-1.78-2.217-.187-.32-.02-.493.14-.652.144-.144.32-.374.48-.56.16-.187.213-.32.32-.534.107-.213.053-.4-.027-.56-.08-.16-.702-1.744-.987-2.377Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'snapchat':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none drop-shadow-[0_0_9px_rgba(255,252,0,0.48)]"
        >
          <path
            d="M16 4.4c-3.98 0-6.86 2.64-6.96 6.86-.02.83.07 1.88.16 2.74-.46.23-.96.36-1.42.36-.42 0-.82-.12-1.1-.22a.95.95 0 0 0-.31-.06c-.45 0-.86.31-.94.75-.08.45.18.88.62 1.06 1.08.44 2.13.79 2.42 1.32.16.3.04.7-.15 1.13-.77 1.72-2.24 3.55-4.38 4.02-.38.08-.65.41-.64.8.01.36.25.67.6.78.98.31 2.05.51 3.16.64.15.42.28.94.46 1.36.12.28.39.44.69.44.14 0 .28-.03.43-.07.72-.19 1.54-.33 2.38-.33.54 0 1.08.06 1.62.21 1.06.3 2.02 1.19 3.35 1.19s2.29-.89 3.35-1.19c.54-.15 1.08-.21 1.62-.21.84 0 1.66.14 2.38.33.15.04.29.07.43.07.3 0 .57-.16.69-.44.18-.42.31-.94.46-1.36 1.11-.13 2.18-.33 3.16-.64.35-.11.59-.42.6-.78.01-.39-.26-.72-.64-.8-2.14-.47-3.61-2.3-4.38-4.02-.19-.43-.31-.83-.15-1.13.29-.53 1.34-.88 2.42-1.32.44-.18.7-.61.62-1.06a.96.96 0 0 0-.94-.75.95.95 0 0 0-.31.06c-.28.1-.68.22-1.1.22-.46 0-.96-.13-1.42-.36.09-.86.18-1.91.16-2.74C22.86 7.04 19.98 4.4 16 4.4Z"
            fill="#FFFC00"
            stroke="#111118"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'tiktok':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none drop-shadow-[0_0_8px_rgba(37,244,238,0.45)]"
        >
          {/* Cyan chromatic layer */}
          <path
            d="M20.9 5.1h-3.6v14.1a3.25 3.25 0 1 1-2.3-3.11v-3.7a6.9 6.9 0 1 0 5.9 6.81v-7.24a9.2 9.2 0 0 0 5.28 1.66v-3.58a5.45 5.45 0 0 1-5.28-4.94Z"
            fill="#25F4EE"
            transform="translate(-1.15 -0.9)"
          />
          {/* Magenta chromatic layer */}
          <path
            d="M20.9 5.1h-3.6v14.1a3.25 3.25 0 1 1-2.3-3.11v-3.7a6.9 6.9 0 1 0 5.9 6.81v-7.24a9.2 9.2 0 0 0 5.28 1.66v-3.58a5.45 5.45 0 0 1-5.28-4.94Z"
            fill="#FE2C55"
            transform="translate(1.15 0.9)"
          />
          {/* Pure white core mark */}
          <path
            d="M20.9 5.1h-3.6v14.1a3.25 3.25 0 1 1-2.3-3.11v-3.7a6.9 6.9 0 1 0 5.9 6.81v-7.24a9.2 9.2 0 0 0 5.28 1.66v-3.58a5.45 5.45 0 0 1-5.28-4.94Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'facebook':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none drop-shadow-[0_0_9px_rgba(24,119,242,0.55)]"
        >
          <circle cx="16" cy="16" r="12.8" fill="#1877F2" />
          <path
            d="M20.95 20.55l.57-3.71h-3.56v-2.41c0-1.01.5-2 2.09-2h1.62V9.27s-1.47-.25-2.87-.25c-2.93 0-4.85 1.78-4.85 5v2.82h-3.26v3.71h3.26v8.97a13 13 0 0 0 4.01 0v-8.97h2.99Z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'instagram':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none drop-shadow-[0_0_9px_rgba(221,42,123,0.5)]"
        >
          <defs>
            <radialGradient
              id="ig-official-grad"
              cx="30%"
              cy="107%"
              r="140%"
              fx="30%"
              fy="107%"
            >
              <stop offset="0%" stopColor="#FDF497" />
              <stop offset="8%" stopColor="#FDF497" />
              <stop offset="45%" stopColor="#FD5949" />
              <stop offset="66%" stopColor="#D6249F" />
              <stop offset="94%" stopColor="#285AEB" />
            </radialGradient>
          </defs>
          <rect
            x="3.6"
            y="3.6"
            width="24.8"
            height="24.8"
            rx="7.2"
            fill="url(#ig-official-grad)"
          />
          <rect
            x="7.7"
            y="7.7"
            width="16.6"
            height="16.6"
            rx="4.6"
            stroke="#FFFFFF"
            strokeWidth="2.1"
          />
          <circle
            cx="16"
            cy="16"
            r="4.1"
            stroke="#FFFFFF"
            strokeWidth="2.1"
          />
          <circle cx="20.75" cy="11.25" r="1.25" fill="#FFFFFF" />
        </svg>
      );

    case 'gmail':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none select-none drop-shadow-[0_0_8px_rgba(234,67,53,0.45)]"
        >
          {/* Left blue pillar */}
          <path
            d="M4.2 12.1v11.6a2.1 2.1 0 0 0 2.1 2.1h3.5V16.4L4.2 12.1Z"
            fill="#4285F4"
          />
          {/* Right green pillar */}
          <path
            d="M27.8 12.1v11.6a2.1 2.1 0 0 1-2.1 2.1h-3.5V16.4l5.6-4.3Z"
            fill="#34A853"
          />
          {/* Upper-right yellow fold */}
          <path
            d="M22.2 10.6v5.8l5.6-4.3V9.5c0-1.95-2.22-3.06-3.78-1.89l-1.82 2.99Z"
            fill="#FBBC04"
          />
          {/* Center red M wings */}
          <path
            d="M9.8 16.4v-5.8L16 15.25l6.2-4.65v5.8L16 21.05 9.8 16.4Z"
            fill="#EA4335"
          />
          {/* Upper-left deep red fold */}
          <path
            d="M4.2 9.5v2.6l5.6 4.3v-5.8L7.98 7.61C6.42 6.44 4.2 7.55 4.2 9.5Z"
            fill="#C5221F"
          />
        </svg>
      );
  }
}
