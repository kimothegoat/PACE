import type { ReactNode } from 'react'
import { FlaskConical } from 'lucide-react'

interface CardProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'section' | 'article'
  padded?: boolean
}

export function Card({ children, className = '', as: Tag = 'div', padded = true }: CardProps) {
  return (
    <Tag
      className={`rounded-card border border-line-soft bg-surface shadow-card ${padded ? 'p-5 sm:p-6' : ''} ${className}`}
    >
      {children}
    </Tag>
  )
}

interface CardHeaderProps {
  title: string
  subtitle?: string
  icon?: ReactNode
  action?: ReactNode
  className?: string
}

export function CardHeader({ title, subtitle, icon, action, className = '' }: CardHeaderProps) {
  return (
    <div className={`flex items-start justify-between gap-3 ${className}`}>
      <div className="flex min-w-0 items-start gap-3">
        {icon ? (
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-hi text-accent-hi">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
          {subtitle ? <p className="mt-0.5 text-[13px] leading-snug text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function SampleBadge({ label = 'Sample data' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-warn/45 bg-warn/10 px-1.5 py-0.5 text-[10.5px] font-medium tracking-wide text-warn uppercase">
      <FlaskConical className="h-3 w-3" strokeWidth={2.2} />
      {label}
    </span>
  )
}

export function SavedBadge({ label = 'Saved' }: { label?: string }) {
  return (
    <span className="inline-flex items-center rounded-md border border-accent/35 bg-accent/10 px-1.5 py-0.5 text-[10.5px] font-medium tracking-wide text-accent-hi uppercase">
      {label}
    </span>
  )
}

interface PageHeaderProps {
  title: string
  description: string
  eyebrow?: string
  children?: ReactNode
}

export function PageHeader({ title, description, eyebrow, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 text-[11px] font-semibold tracking-[0.16em] text-faint uppercase">{eyebrow}</p>
        ) : null}
        <h1 className="text-balance text-2xl font-semibold text-ink sm:text-[28px]">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
      </div>
      {children ? <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-base-soft/60 px-6 py-8 text-center">
      {icon ? (
        <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface text-muted">
          {icon}
        </span>
      ) : null}
      <p className="text-sm font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
