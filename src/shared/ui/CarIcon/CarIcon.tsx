interface CarIconProps {
  color: string;
  className?: string | undefined;
  title?: string;
}

/* A simple side-view car silhouette whose body takes the selected colour. */
export function CarIcon({ color, className, title = 'car' }: CarIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 50"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill={color}
        d="M6 34 L18 34 L30 20 L74 20 L88 34 L112 34 Q116 34 116 38 L116 40 L4 40 L4 38 Q4 34 6 34 Z"
      />
      <rect x="36" y="22" width="14" height="11" rx="2" fill="rgba(255,255,255,0.65)" />
      <rect x="54" y="22" width="16" height="11" rx="2" fill="rgba(255,255,255,0.65)" />
      <circle cx="32" cy="42" r="7" fill="#1a1a1a" />
      <circle cx="32" cy="42" r="3" fill="#888" />
      <circle cx="90" cy="42" r="7" fill="#1a1a1a" />
      <circle cx="90" cy="42" r="3" fill="#888" />
    </svg>
  );
}
