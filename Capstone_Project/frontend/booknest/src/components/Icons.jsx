export function BrandLogo({ size = 'md' }) {
  const s = size === 'lg' ? 36 : 30;
  return (
    <span className={`brand brand-${size}`}>
      <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <path
          d="M20 11.5C17.2 9.2 13 8.2 7.5 8.5C6.7 8.55 6 9.2 6 10V29C6 29.85 6.72 30.52 7.57 30.48C12.8 30.2 16.9 31.2 20 33.5C23.1 31.2 27.2 30.2 32.43 30.48C33.28 30.52 34 29.85 34 29V10C34 9.2 33.3 8.55 32.5 8.5C27 8.2 22.8 9.2 20 11.5Z"
          stroke="#111827"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M20 11.5V33.5" stroke="#F97316" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M10.5 14.5C13 14.2 15.2 14.7 16.8 15.7" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
        <path d="M10.5 20C13 19.7 15.2 20.2 16.8 21.2" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
        <path d="M29.5 14.5C27 14.2 24.8 14.7 23.2 15.7" stroke="#F97316" strokeWidth="2" strokeLinecap="round" />
        <path d="M29.5 20C27 19.7 24.8 20.2 23.2 21.2" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
      </svg>
      <span className="brand-word">
        <span className="brand-dark">Book</span>
        <span className="brand-orange">Nest</span>
      </span>
    </span>
  );
}

export function OrangeSwoosh({ className = '' }) {
  return (
    <svg className={`orange-swoosh ${className}`} viewBox="0 0 220 18" fill="none" aria-hidden="true">
      <path
        d="M4 13.5C64 2.5 148 1.5 216 9.5"
        stroke="#F97316"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' };

export const IconSearch = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export const IconHeart = ({ size = 19, filled = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#F97316' : 'none'} stroke={filled ? '#F97316' : 'currentColor'} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8 3.6 4.8 7 4.8c1.9 0 3.4 1 5 2.7 1.6-1.7 3.1-2.7 5-2.7 3.4 0 5.4 3.2 4.2 6.5-1.7 4.5-9.2 9.2-9.2 9.2z" />
  </svg>
);

export const IconCart = ({ size = 19 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <circle cx="9" cy="20" r="1.4" />
    <circle cx="18" cy="20" r="1.4" />
    <path d="M3 4h2.5l2.2 11.2a2 2 0 002 1.6h8.8a2 2 0 001.9-1.4L22 8H6.3" />
  </svg>
);

export const IconUser = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20a7.5 7.5 0 0115 0" />
  </svg>
);

export const IconUserPlus = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <circle cx="9.5" cy="8" r="3.8" />
    <path d="M3 20a6.5 6.5 0 0113 0" />
    <path d="M19 8v6M16 11h6" />
  </svg>
);

export const IconBook = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M12 6.5C10.2 5 7.5 4.5 4 4.8v13.5c3.5-.3 6.2.2 8 1.7 1.8-1.5 4.5-2 8-1.7V4.8c-3.5-.3-6.2.2-8 1.7z" />
    <path d="M12 6.5V20" />
  </svg>
);

export const IconBookmark = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M6.5 4h11a1 1 0 011 1v15l-6.5-3.8L5.5 20V5a1 1 0 011-1z" />
  </svg>
);

export const IconShield = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
    <path d="M9.5 12l1.8 1.8 3.6-3.6" />
  </svg>
);

export const IconBolt = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M13 2L4.5 13H11l-1 9 8.5-11H12l1-9z" />
  </svg>
);

export const IconRefresh = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M20 11a8 8 0 10-2.3 5.7" />
    <path d="M20 5v6h-6" />
  </svg>
);

export const IconSparkle = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2L12 2z" />
  </svg>
);

export const IconStar = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#F97316">
    <path d="M12 2.5l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7L12 17.6 6.1 20.9l1.2-6.7-4.9-4.7 6.7-.9L12 2.5z" />
  </svg>
);

export const IconMail = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M4 7l8 6 8-6" />
  </svg>
);

export const IconLock = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <rect x="5" y="11" width="14" height="9.5" rx="2.5" />
    <path d="M8.5 11V8a3.5 3.5 0 017 0v3" />
  </svg>
);

export const IconEye = ({ size = 18, off = false }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
    <circle cx="12" cy="12" r="2.8" />
    {off && <path d="M4 4l16 16" />}
  </svg>
);

export const IconArrowRight = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export const IconChevronDown = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const IconChevronLeft = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

export const IconChevronRight = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const IconCalendar = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3.5V7M16 3.5V7" />
  </svg>
);

export const IconGlobe = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
  </svg>
);

export const IconHome = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M3.5 11L12 4l8.5 7M6 9.5V20h12V9.5" />
  </svg>
);

export const IconCheckCircle = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#16A34A">
    <circle cx="12" cy="12" r="10" />
    <path d="M8 12.2l2.6 2.6L16 9.5" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

export const IconZoom = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" />
  </svg>
);

export const IconLink = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M10 14a4 4 0 005.6 0l3-3a4 4 0 10-5.6-5.6l-1.5 1.5" />
    <path d="M14 10a4 4 0 00-5.6 0l-3 3a4 4 0 105.6 5.6l1.5-1.5" />
  </svg>
);

export const IconClose = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const IconTrash = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...p}>
    <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />
  </svg>
);

export const IconGoogle = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.9c-.3 1.4-1 2.6-2.2 3.4v2.8h3.6c2.1-1.9 3.2-4.7 3.2-8.1z" />
    <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.8 0-5.2-1.9-6.1-4.5H2.2v2.9C4 20.6 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.9 14.1c-.2-.7-.4-1.4-.4-2.1s.1-1.4.4-2.1V7H2.2C1.4 8.5 1 10.2 1 12s.4 3.5 1.2 5l3.7-2.9z" />
    <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1C17.4 2.2 15 1 12 1 7.7 1 4 3.4 2.2 7l3.7 2.9C6.8 7.3 9.2 5.4 12 5.4z" />
  </svg>
);

export const IconGitHub = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#111827" aria-hidden="true">
    <path d="M12 2a10 10 0 00-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.6 9.6 0 0112 6.8c.85 0 1.7.11 2.5.33 1.9-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0012 2z" />
  </svg>
);

export const IconApple = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="#111827" aria-hidden="true">
    <path d="M16.4 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.5-2.5-1.7-3.1-1.7-1.3-.1-2.6.8-3.2.8-.7 0-1.7-.8-2.8-.7-1.4 0-2.8.8-3.5 2.1-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.7 2.2 1.1 0 1.5-.7 2.8-.7 1.3 0 1.7.7 2.8.7 1.2 0 1.9-1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.4 0 0-2.4-.9-2.4-3.5zM14.2 6.3c.6-.7 1-1.7.9-2.8-.9 0-1.9.6-2.5 1.3-.6.6-1 1.7-.9 2.7 1 .1 1.9-.5 2.5-1.2z" />
  </svg>
);
