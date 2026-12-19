// Simple line icons (feather-style) and neutral provider marks drawn for this project.
type P = { size?: number; className?: string };
const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const Globe = ({ size = 18, className }: P) => (
  <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" {...line}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);
export const ChevronDown = ({ size = 16, className }: P) => (
  <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" {...line}><polyline points="6 9 12 15 18 9" /></svg>
);
export const ChevronRight = ({ size = 14, className }: P) => (
  <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" {...line}><polyline points="9 18 15 12 9 6" /></svg>
);
export const ChevronLeft = ({ size = 14, className }: P) => (
  <svg aria-hidden="true" className={className} width={size} height={size} viewBox="0 0 24 24" {...line}><polyline points="15 18 9 12 15 6" /></svg>
);
export const Mail = ({ size = 20 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" {...line}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);
export const Lock = ({ size = 20 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" {...line}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
export const Close = ({ size = 12 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" {...line} strokeWidth={2.5}>
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);
export const Eye = ({ size = 18 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" {...line}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
  </svg>
);
export const EyeOff = ({ size = 18 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" {...line}>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);
export const ArrowLeft = ({ size = 20 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 48 48" fill="none">
    <path d="M37 24H11M11 24L22 13M11 24L22 35" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* Neutral provider marks: a four-colour ring, a fruit silhouette and an angular "A" mark. */
export const RingMark = ({ size = 20 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" strokeWidth="4.2">
    <path d="M19.4 6.6A9 9 0 0 0 4.2 7.6" stroke="#EA4335" />
    <path d="M4.2 7.6a9 9 0 0 0 0 8.8" stroke="#FBBC05" />
    <path d="M4.2 16.4a9 9 0 0 0 14.6 1.4" stroke="#34A853" />
    <path d="M18.8 17.8A9 9 0 0 0 21 12h-8.6" stroke="#4285F4" />
  </svg>
);
export const FruitMark = ({ size = 20 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 7.3c1.3-1 2.9-1.4 4.2-1 2 .6 3.2 2.3 3.4 3.4-1.6.8-2.6 2.3-2.4 4.1.2 1.6 1.2 2.8 2.6 3.4-.6 1.6-1.5 3.1-2.6 4.1-.9.8-1.9.9-2.9.5-.9-.4-1.6-.5-2.5 0-1 .5-2 .4-2.9-.4C6.5 19.2 4.6 15.5 5 11.8c.3-3 2.3-5 4.7-5 .9 0 1.6.3 2.3.5z" />
    <path d="M12.3 6.2c-.1-1.6 1.2-3.4 3-3.7.2 1.8-1.2 3.5-3 3.7z" />
  </svg>
);
export const AngleMark = ({ size = 20 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 17" fill="currentColor">
    <path d="M6.2 0.5h3.6L16 16.5h-3.4l-1.3-3.4H4.7l-1.3 3.4H0zM5.8 10.2h4.4L8 4.6z" />
    <path d="M14.2 0.5h3.4L24 16.5h-3.4z" />
  </svg>
);
