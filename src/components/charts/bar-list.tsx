import { motion, useReducedMotion } from 'motion/react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { EASE_OUT } from '@/lib/motion'

export interface BarRow {
  key: string
  label: string
  value: number
}

interface BarListProps {
  rows: readonly BarRow[]
  /** Accessible name of the whole figure. */
  label: string
  /** Fill class for every bar (one series, so one colour). */
  fill?: string
}

/** Leave room after the longest bar for its count. */
const MAX_BAR_SHARE = 82

/**
 * Horizontal bars, one series: name, then the bar from a shared baseline with its count at the
 * tip. One grid, so the name column fits the longest name in any language.
 */
export function BarList({ rows, label, fill = 'bg-forest-700' }: BarListProps) {
  const reduced = useReducedMotion() ?? false
  const max = Math.max(1, ...rows.map((r) => r.value))
  return (
    <dl aria-label={label} className="m-0 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5">
      {rows.map((r) => (
        <div key={r.key} className="contents">
          <dt className="indic-relax max-w-[11rem] text-[13px] text-zinc-600">{r.label}</dt>
          <dd className="m-0 flex min-w-0 items-center gap-2 border-l border-zinc-300">
            <motion.span
              aria-hidden
              className={cn('block h-4 rounded-r-[4px]', fill)}
              initial={{ width: 0 }}
              animate={{ width: `${(r.value / max) * MAX_BAR_SHARE}%` }}
              transition={{ duration: reduced ? 0 : 0.5, ease: EASE_OUT }}
            />
            <span className="shrink-0 text-[13px] font-semibold text-zinc-900 tabular-nums">{formatNumber(r.value)}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}
