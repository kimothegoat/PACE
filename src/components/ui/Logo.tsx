export function PaceMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="url(#pace-mark-gradient)" />
      <path
        d="M9 22.5V9.8h7.4c3.1 0 5.1 1.7 5.1 4.5s-2 4.5-5.1 4.5H13"
        stroke="white"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22.6" cy="22.6" r="2.2" fill="white" fillOpacity="0.92" />
      <defs>
        <linearGradient id="pace-mark-gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3988F7" />
          <stop offset="1" stopColor="#2A63C8" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function PaceLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <PaceMark className={compact ? 'h-8 w-8' : 'h-9 w-9'} />
      <div className="leading-none">
        <span className={`block font-semibold tracking-[0.18em] text-ink ${compact ? 'text-[15px]' : 'text-[17px]'}`}>
          PACE
        </span>
        {!compact ? <span className="mt-1 block text-[11px] tracking-tight text-faint">Take control of your day</span> : null}
      </div>
    </div>
  )
}
