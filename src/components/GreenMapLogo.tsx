interface GreenMapLogoProps {
  compact?: boolean;
}

/** Exact eagle mark + wordmark ported from the user's Bản đồ Việt Nam GreenMap.html */
export function GreenMapLogo({ compact = false }: GreenMapLogoProps) {
  const size = compact ? 'w-9 h-9' : 'w-11 h-11 sm:w-12 sm:h-12';
  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className={`${size} block shrink-0 drop-shadow-sm`}
      >
        <path
          d="M25 45h14l2.5 11-4.5-3-5 4-5-4-4.5 3Z"
          fill="#fffdf7"
          stroke="rgba(107,68,35,.4)"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M31 28C24 18 14 11 3.5 7.5c1.8 5 2.6 9.5 2 14 2.8-1 5.4-.9 7.6.2-2.2 2.6-3.4 5.6-3.6 9 2.6-1.2 5-1.4 7.2-.6-.9 2.7-.9 5.3.2 7.9 4-2.4 9-4.3 14.1-4.7Z"
          fill="#2f6b3c"
        />
        <path
          d="M33 28C40 18 50 11 60.5 7.5c-1.8 5-2.6 9.5-2 14-2.8-1-5.4-.9-7.6.2 2.2 2.6 3.4 5.6 3.6 9-2.6-1.2-5-1.4-7.2-.6.9 2.7.9 5.3-.2 7.9-4-2.4-9-4.3-14.1-4.7Z"
          fill="#2f6b3c"
        />
        <path
          d="M27.5 27C22 20.5 16 15.5 9.5 12.5M26 31.5C20.5 27 15.5 24 11 23M36.5 27C42 20.5 48 15.5 54.5 12.5M38 31.5C43.5 27 48.5 24 53 23"
          fill="none"
          stroke="#fffaf0"
          strokeOpacity=".55"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M32 23.5c-5 4-7.2 11.5-5.4 19 .9 3.9 3 6.5 5.4 6.5s4.5-2.6 5.4-6.5c1.8-7.5-.4-15-5.4-19Z"
          fill="#6b4423"
        />
        <path
          d="M28.5 33c1.2 1.4 2.4 2 3.5 2s2.3-.6 3.5-2M28.8 38c1.1 1.2 2.2 1.8 3.2 1.8s2.1-.6 3.2-1.8"
          fill="none"
          stroke="#f0d9b5"
          strokeOpacity=".85"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M32 11.5c4.4 0 7.5 3.2 7.5 7.4 0 4.8-3.3 8.1-7.5 8.1s-7.5-3.3-7.5-8.1c0-4.2 3.1-7.4 7.5-7.4Z"
          fill="#fffdf7"
          stroke="rgba(107,68,35,.4)"
          strokeWidth="1.2"
        />
        <path
          d="M28.6 20.2h6.8L32 26.4Z"
          fill="#d97706"
          stroke="#b45309"
          strokeWidth=".8"
          strokeLinejoin="round"
        />
        <path
          d="M26.8 15.8l4 1.6M37.2 15.8l-4 1.6"
          fill="none"
          stroke="#6b4423"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <circle cx="29.6" cy="18.6" r="1.15" fill="#2b1a0c" />
        <circle cx="34.4" cy="18.6" r="1.15" fill="#2b1a0c" />
      </svg>
      <span
        className={`${compact ? 'text-lg' : 'text-xl sm:text-2xl'} font-extrabold tracking-tight leading-none whitespace-nowrap`}
        style={{ color: '#1e6b3a' }}
      >
        Green<span style={{ color: '#4a2c14' }}>Map</span>
      </span>
    </div>
  );
}
