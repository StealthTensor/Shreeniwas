import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'

type Variant = 'plain' | 'subtle' | 'outline' | 'glass'

const variants: Record<Variant, string> = {
  plain: 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900',
  subtle: 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200/70 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800',
  outline:
    'border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900',
  glass: 'bg-white/10 text-white hover:bg-white/15',
}

const cls = (variant: Variant, size: 'sm' | 'md', className?: string) =>
  cn(
    'relative inline-flex shrink-0 items-center justify-center rounded-full transition-[background-color,transform] duration-150 ease-out-quint active:scale-[0.94] active:duration-0',
    size === 'sm' ? 'size-9' : 'size-11',
    variants[variant],
    className,
  )

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  label: string
  icon: ReactNode
  variant?: Variant
  size?: 'sm' | 'md'
  badge?: number | boolean
  to?: never
}

interface IconLinkProps {
  label: string
  icon: ReactNode
  variant?: Variant
  size?: 'sm' | 'md'
  badge?: number | boolean
  to: string
  className?: string
}

function Badge({ value }: { value: number | boolean | undefined }) {
  if (!value) return null
  return typeof value === 'number' ? (
    <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-zinc-50 dark:ring-black">
      {value > 9 ? '9+' : value}
    </span>
  ) : (
    <span className="absolute top-2 right-2 size-2 rounded-full bg-rose-600 ring-2 ring-zinc-50 dark:ring-black" />
  )
}

export function IconButton({ label, icon, variant = 'plain', size = 'md', badge, className, onClick, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cls(variant, size, className)}
      onClick={(e) => {
        tick()
        onClick?.(e)
      }}
      {...rest}
    >
      {icon}
      <Badge value={badge} />
    </button>
  )
}

export function IconLink({ label, icon, variant = 'plain', size = 'md', badge, to, className }: IconLinkProps) {
  return (
    <Link to={to} aria-label={label} title={label} className={cls(variant, size, className)} onClick={() => tick()}>
      {icon}
      <Badge value={badge} />
    </Link>
  )
}
