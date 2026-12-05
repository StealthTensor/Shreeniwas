import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { EASE_OUT } from '@/lib/motion'

export interface ColumnSeries {
  key: string
  label: string
  /** Fill class for the column and its swatch, e.g. `bg-forest-700`. */
  fill: string
}

export interface ColumnGroup {
  key: string
  label: string
  /** One value per series, in series order. */
  values: readonly number[]
}

interface ColumnChartProps {
  series: readonly ColumnSeries[]
  groups: readonly ColumnGroup[]
  /** Axis ticks from 0 up; the last one is the top of the plot. */
  ticks: readonly number[]
  /** Table caption and the figure's accessible name. */
  label: string
  /** Group whose numbers are set bold (e.g. a Total column). */
  strongGroup?: string
  height?: number
}

/** Share of the width the group columns take together; the first column holds ticks and row names. */
const PLOT_SHARE = 66

/**
 * Grouped columns with the numbers in a table straight under them (the portal's Graph + Grid
 * Data in one). One table: the chart is its decorative first row, so every group's bars, label
 * and numbers sit in the same column. Hairline grid, 20px columns, 4px rounded tops, 2px gap.
 * Hover or tap a group to highlight its column.
 */
export function ColumnChart({ series, groups, ticks, label, strongGroup, height = 132 }: ColumnChartProps) {
  const reduced = useReducedMotion() ?? false
  const [active, setActive] = useState<string | null>(null)
  const top = ticks[ticks.length - 1] || 1
  const colWidth = `${PLOT_SHARE / Math.max(1, groups.length)}%`
  const band = (key: string) => active === key && 'bg-forest-50'

  return (
    <table className="w-full border-collapse text-[13px] tabular-nums" onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}>
      <caption className="sr-only">{label}</caption>
      <colgroup>
        <col />
        {groups.map((g) => (
          <col key={g.key} style={{ width: colWidth }} />
        ))}
      </colgroup>
      <thead>
        <tr aria-hidden>
          <td className="relative p-0 pr-2 align-top" style={{ height }}>
            {ticks.map((v) => (
              <span
                key={v}
                className="absolute right-2 translate-y-1/2 text-[11px] leading-none text-zinc-400"
                style={{ bottom: `${(v / top) * 100}%` }}
              >
                {formatNumber(v)}
              </span>
            ))}
          </td>
          <td colSpan={groups.length} className="relative p-0" style={{ height }}>
            {ticks.map((v) => (
              <span
                key={v}
                className={cn('absolute inset-x-0 h-px', v === 0 ? 'bg-zinc-300' : 'bg-zinc-100')}
                style={{ bottom: `${(v / top) * 100}%` }}
              />
            ))}
            <div className="absolute inset-0 flex">
              {groups.map((g) => (
                <div
                  key={g.key}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(g.key)}
                  onClick={() => setActive(active === g.key ? null : g.key)}
                  className={cn('flex h-full flex-1 items-end justify-center gap-[2px] rounded-t-lg transition-colors duration-150', band(g.key))}
                >
                  {series.map((s, i) => (
                    <motion.span
                      key={s.key}
                      className={cn('block w-5 rounded-t-[4px]', s.fill)}
                      initial={{ height: 0 }}
                      animate={{ height: `${((g.values[i] ?? 0) / top) * 100}%` }}
                      transition={{ duration: reduced ? 0 : 0.5, ease: EASE_OUT }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </td>
        </tr>
        <tr>
          <td />
          {groups.map((g) => (
            <th key={g.key} scope="col" className={cn('pt-2 pb-1.5 text-center text-[12px] font-medium text-zinc-500 transition-colors', band(g.key))}>
              {g.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {series.map((s, i) => (
          <tr key={s.key} className="border-t border-zinc-100">
            <th scope="row" className="py-2 pr-2 text-left font-normal text-zinc-700">
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className={cn('size-2.5 shrink-0 rounded-[3px]', s.fill)} />
                <span className="indic-relax">{s.label}</span>
              </span>
            </th>
            {groups.map((g) => (
              <td
                key={g.key}
                className={cn(
                  'py-2 text-center transition-colors',
                  g.key === strongGroup ? 'font-semibold text-zinc-900' : 'text-zinc-700',
                  band(g.key),
                )}
              >
                {formatNumber(g.values[i] ?? 0)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
