import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

type Pad = 'none' | 'sm' | 'md' | 'lg'
const pads: Record<Pad, string> = { none: 'p-0', sm: 'p-3', md: 'p-4', lg: 'p-5' }

export const cardSurface =
  'rounded-3xl border border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  pad?: Pad
  inset?: boolean
}

/** Hairline surface. `inset` = recessed tray (no border) for grouping inside cards. */
export function Card({ pad = 'md', inset, className, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        inset ? 'rounded-2xl bg-zinc-100/70 dark:bg-zinc-900/60' : cardSurface,
        pads[pad],
        className,
      )}
      {...rest}
    />
  )
}

interface CardLinkProps {
  to: string
  pad?: Pad
  className?: string
  children: ReactNode
  'aria-label'?: string
}

export function CardLink({ to, pad = 'md', className, children, ...rest }: CardLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        cardSurface,
        pads[pad],
        'block transition-[background-color,transform] duration-150 ease-out-quint hover:bg-zinc-50 active:scale-[0.99] active:duration-0 dark:hover:bg-zinc-900/60',
        className,
      )}
      {...rest}
    >
      {children}
    </Link>
  )
}
