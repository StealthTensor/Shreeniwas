import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { EASE_OUT } from '@/lib/motion'

interface ProgressProps {
  value: number
  max?: number
  className?: string
  barClassName?: string
  label: string
}

/** Linear progress. Animates transform (scaleX), never width. */
export function Progress({ value, max = 100, className, barClassName, label }: ProgressProps) {
  const pct = Math.max(0, Math.min(1, value / max))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800', className)}
    >
      <motion.div
        className={cn('h-full origin-left rounded-full bg-zinc-900 dark:bg-zinc-100', barClassName)}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: pct }}
        transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.15 }}
      />
    </div>
  )
}

interface RingProps {
  value: number
  max?: number
  size?: number
  stroke?: number
  className?: string
  trackClassName?: string
  barClassName?: string
  children?: ReactNode
  label: string
}

export function Ring({ value, max = 100, size = 64, stroke = 6, className, trackClassName, barClassName, children, label }: RingProps) {
  const pct = Math.max(0, Math.min(1, value / max))
  const r = (size - stroke) / 2
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.round(value)}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={cn('stroke-zinc-100 dark:stroke-zinc-800', trackClassName)} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={cn('stroke-zinc-900 dark:stroke-zinc-100', barClassName)}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: pct }}
          transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.2 }}
        />
      </svg>
      {children && <div className="absolute inset-0 flex items-center justify-center">{children}</div>}
    </div>
  )
}
