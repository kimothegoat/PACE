import type { LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft'
type Size = 'sm' | 'md'

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-accent text-white shadow-[0_10px_24px_-12px_rgba(57,136,247,0.9)] hover:bg-accent-hi active:bg-accent-deep',
  secondary: 'border border-line bg-surface text-ink hover:border-accent/45 hover:bg-surface-hi',
  ghost: 'text-muted hover:bg-white/[0.06] hover:text-ink',
  danger: 'border border-danger/35 bg-danger/10 text-[#ffc9c9] hover:border-danger/60 hover:bg-danger/15',
  soft: 'bg-accent/12 text-accent-hi hover:bg-accent/20',
}

const SIZES: Record<Size, string> = {
  sm: 'h-8 rounded-lg px-3 text-[13px] gap-1.5',
  md: 'h-10 rounded-xl px-4 text-sm gap-2',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: LucideIcon
  iconRight?: LucideIcon
  children?: ReactNode
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center font-medium whitespace-nowrap transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...rest}
    >
      {Icon ? <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={2} /> : null}
      {children}
      {IconRight ? <IconRight className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} strokeWidth={2} /> : null}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: LucideIcon
  label: string
  variant?: Variant
  size?: Size
}

export function IconButton({ icon: Icon, label, variant = 'ghost', size = 'md', className = '', ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center rounded-xl transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
        size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'
      } ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]'} strokeWidth={2} />
    </button>
  )
}
