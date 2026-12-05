import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

export interface LegRow {
  key: string
  label: string
  left: number
  right: number
  strong?: boolean
}

/** Left/right PV as a plain two-column table: the portal's L/R column pairs, stacked for a phone. */
export function LegTable({ rows, className }: { rows: readonly LegRow[]; className?: string }) {
  const { t } = useTranslation('commission')
  return (
    <table className={cn('w-full table-fixed text-[14px] tabular-nums', className)}>
      <thead>
        <tr className="text-xs text-zinc-500">
          <th scope="col" className="w-[44%] pb-1.5 text-left font-medium">
            <span className="sr-only">PV</span>
          </th>
          <th scope="col" className="pb-1.5 text-right font-medium">
            {t('legs.left')}
          </th>
          <th scope="col" className="pb-1.5 text-right font-medium">
            {t('legs.right')}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className={cn('border-t border-forest-100/80', r.strong && 'font-semibold')}>
            <th scope="row" className={cn('indic-relax py-1.5 pr-2 text-left leading-snug font-normal text-zinc-600', r.strong && 'font-semibold text-zinc-900')}>
              {r.label}
            </th>
            <td className="py-1.5 text-right text-zinc-900">{formatNumber(r.left)}</td>
            <td className="py-1.5 text-right text-zinc-900">{formatNumber(r.right)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
