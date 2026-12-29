interface ProgressRingProps {
  value: number
  size?: number
  stroke?: number
  label?: string
  sublabel?: string
  tone?: string
  track?: string
  className?: string
}

export function ProgressRing({
  value,
  size = 132,
  stroke = 11,
  label,
  sublabel,
  tone = 'var(--color-accent)',
  track = 'rgba(255,255,255,0.08)',
  className = '',
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, value))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - clamped / 100)

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className="font-semibold tracking-tight text-ink"
          style={{ fontSize: size >= 120 ? 28 : size >= 80 ? 20 : 15 }}
        >
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel ? <span className="mt-0.5 text-[11px] text-muted">{sublabel}</span> : null}
      </div>
    </div>
  )
}

export function ProgressBar({
  value,
  tone = 'var(--color-accent)',
  className = '',
  height = 6,
}: {
  value: number
  tone?: string
  className?: string
  height?: number
}) {
  const clamped = Math.max(0, Math.min(100, value))
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-white/[0.07] ${className}`}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full"
        style={{ width: `${clamped}%`, background: tone, transition: 'width 600ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
    </div>
  )
}

export interface BarDatum {
  label: string
  value: number
  highlight?: boolean
  hint?: string
}

export function BarChart({
  data,
  height = 120,
  max,
  tone = 'var(--color-accent)',
  unit = '%',
  showValues = false,
}: {
  data: BarDatum[]
  height?: number
  max?: number
  tone?: string
  unit?: string
  showValues?: boolean
}) {
  const ceiling = Math.max(1, max ?? Math.max(...data.map((d) => d.value), 100))
  return (
    <div>
      <div className="flex items-end gap-2 sm:gap-3" style={{ height }}>
        {data.map((datum) => {
          const pct = Math.max(2, Math.min(100, (datum.value / ceiling) * 100))
          return (
            <div key={datum.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={datum.hint}>
              <span
                className={`text-[11px] font-medium tabular-nums transition-colors ${
                  datum.highlight ? 'text-ink' : 'text-muted'
                }`}
              >
                {showValues ? `${Math.round(datum.value)}${unit}` : ''}
              </span>
              <div
                className="w-full max-w-[34px] rounded-t-[6px]"
                style={{
                  height: `${pct}%`,
                  background: datum.highlight ? tone : 'rgba(255,255,255,0.1)',
                  transition: 'height 500ms cubic-bezier(0.22, 1, 0.36, 1)',
                  minHeight: 4,
                }}
              />
            </div>
          )
        })}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {data.map((datum) => (
          <span
            key={datum.label}
            className={`flex-1 text-center text-[11px] ${datum.highlight ? 'font-medium text-ink' : 'text-faint'}`}
          >
            {datum.label}
          </span>
        ))}
      </div>
    </div>
  )
}
