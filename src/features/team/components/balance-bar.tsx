import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/cn'
import { EASE_OUT } from '@/lib/motion'

/** Hatched fill for carry-forward PV: present, but not paying out yet. */
export const HATCH =
  'bg-[repeating-linear-gradient(135deg,var(--color-zinc-300)_0_2px,transparent_2px_5px)] dark:bg-[repeating-linear-gradient(135deg,var(--color-zinc-700)_0_2px,transparent_2px_5px)]'

interface BalanceBarProps {
  left: number
  right: number
  label: string
  className?: string
}

/**
 * Diverging bar from a centre axis. Both legs show their matched PV in ink; the
 * stronger leg's excess (carry-forward) is hatched. Animates scaleX only.
 */
export function BalanceBar({ left, right, label, className }: BalanceBarProps) {
  const reduced = useReducedMotion() ?? false
  const max = Math.max(left, right, 1)
  const matched = Math.min(left, right)
  const legs = [
    { side: 'left' as const, value: left },
    { side: 'right' as const, value: right },
  ]

  return (
    <div role="img" aria-label={label} className={cn('relative flex h-3 items-center', className)}>
      {legs.map(({ side, value }) => {
        const total = (value / max) * 100
        const solid = value > 0 ? (matched / value) * 100 : 0
        return (
          <div key={side} className={cn('flex h-full flex-1', side === 'left' ? 'justify-end pr-[3px]' : 'justify-start pl-[3px]')}>
            <motion.div
              className={cn('flex h-full overflow-hidden rounded-full', side === 'left' ? 'origin-right flex-row-reverse' : 'origin-left')}
              style={{ width: `${total}%` }}
              initial={{ scaleX: reduced ? 1 : 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduced ? 0 : 0.8, ease: EASE_OUT, delay: 0.15 }}
            >
              <span className="h-full bg-forest-700 dark:bg-zinc-100" style={{ width: `${solid}%` }} />
              <span className={cn('h-full flex-1', HATCH)} />
            </motion.div>
          </div>
        )
      })}
      <span aria-hidden className="absolute top-1/2 left-1/2 h-5 w-px -translate-x-1/2 -translate-y-1/2 bg-zinc-300 dark:bg-zinc-700" />
    </div>
  )
}
