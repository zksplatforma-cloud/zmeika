interface IconProps {
  className?: string;
}

export function SnakeMark({ className }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#123020" />
      <rect width="64" height="64" rx="14" stroke="rgba(198,242,78,0.35)" strokeWidth="2" />
      <path
        d="M20 45c0 5 5 7 11 7h7c6 0 9-3 9-8s-3-7-9-7H27c-4 0-6-2-6-5s2-5 6-5h13"
        stroke="#c6f24e"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="42" cy="16" r="4.2" fill="#ff6b57" />
    </svg>
  );
}

export function SlitherSnake({ className }: IconProps) {
  return (
    <svg viewBox="0 0 160 48" className={className} fill="none" aria-hidden="true">
      <path
        d="M6 30c10-16 20-16 30 0s20 16 30 0 20-16 30 0 20 16 30 0 16-14 26-8"
        stroke="#8fd63c"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray="10 8"
        className="animate-slither"
      />
      <circle cx="150" cy="16" r="5" fill="#ff6b57" />
    </svg>
  );
}

export function CrownIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M3 7l4.5 4L12 4l4.5 7L21 7l-1.6 11.2a2 2 0 0 1-2 1.8H6.6a2 2 0 0 1-2-1.8L3 7z" />
    </svg>
  );
}

export function TrophyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 21h8M12 17v4M7 4h10v6a5 5 0 0 1-10 0V4z" />
      <path d="M7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5" />
    </svg>
  );
}

export function PlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M7 4.8c0-1.2 1.3-1.9 2.3-1.3l11 6.9c1 .6 1 2 0 2.6l-11 6.9c-1 .6-2.3-.1-2.3-1.3V4.8z" />
    </svg>
  );
}

export function PauseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <rect x="5.5" y="4" width="4.6" height="16" rx="1.4" />
      <rect x="13.9" y="4" width="4.6" height="16" rx="1.4" />
    </svg>
  );
}

export function RestartIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 8.5A9 9 0 1 1 3 13" />
      <path d="M3 4v5h5" />
    </svg>
  );
}

export function HomeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3.5 11L12 3.5 20.5 11" />
      <path d="M6 10v10h4.5v-6h3v6H18V10" />
    </svg>
  );
}

export function SoundOnIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </svg>
  );
}

export function SoundOffIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
      <path d="M17 9l5 6M22 9l-5 6" />
    </svg>
  );
}

export function ChevronIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 5.2c.8 0 1.5.4 2 1l5.4 7.2c.9 1.2 0 3-1.6 3H6.2c-1.6 0-2.5-1.8-1.6-3L10 6.2c.5-.6 1.2-1 2-1z" />
    </svg>
  );
}

export function GaugeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 18a9 9 0 1 1 15 0" />
      <path d="M12 13.5L16 8" />
      <circle cx="12" cy="14.5" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LengthIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="9" width="5.5" height="5.5" rx="1.5" fill="currentColor" stroke="none" />
      <rect x="9.5" y="9" width="5.5" height="5.5" rx="1.5" opacity="0.65" />
      <rect x="16" y="9" width="5.5" height="5.5" rx="1.5" opacity="0.35" />
    </svg>
  );
}

export function KeyboardIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="6" width="19" height="12" rx="2" />
      <path d="M6.5 10h.01M10.2 10h.01M13.9 10h.01M17.6 10h.01M6.5 14h.01M17.6 14h.01M9.5 14h5" />
    </svg>
  );
}

export function SwipeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11l4.6 1.6a2 2 0 0 1 1.3 2.4l-1 4a3 3 0 0 1-2.9 2.3H9.8a3 3 0 0 1-2.4-1.2L4 16l1.7-1.7a2 2 0 0 1 2.3-.4L9 14.5" />
      <path d="M4.5 6.5L7 4l2.5 2.5" />
    </svg>
  );
}

export function AppleIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 6.6c-2.8-1.7-6.5-.4-7.3 2.8-.8 3.2 1 7.3 3.4 9.3 1 .9 2.4.9 3.4 0 .3-.3.8-.3 1.1 0 1 .9 2.4.9 3.4 0 2.4-2 4.2-6.1 3.4-9.3-.9-3.2-4.5-4.5-7.4-2.8z" />
      <path d="M12 6.5c0-1.8 1-3 2.8-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function SparkIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.2 6.6L21 12l-6.8 3.4L12 22l-2.2-6.6L3 12l6.8-3.4L12 2z" />
    </svg>
  );
}
