import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { NumberRoll } from '@/components/ui/number-roll'
import { formatNumber } from '@/lib/format'
import type { TeamSummary } from '@/types/domain'
import { legTotals } from '../lib/purchase'

/**
 * Portal › My Network › My Downline summary: Left / Right Count and Confirm Left / Right Count,
 * with totals. "Confirm" = Paid (joining kit bought); the rest are Unpaid and worth a follow-up.
 */
export function SummaryCard({ team }: { team: TeamSummary }) {
  const { t } = useTranslation('team')
  const total = legTotals(team.left, team.right)
  const cells = [
    { key: 'leftCount', value: team.left.count },
    { key: 'rightCount', value: team.right.count },
    { key: 'confirmLeft', value: team.left.confirmed },
    { key: 'confirmRight', value: team.right.confirmed },
  ] as const

  return (
    <Card pad="none" className="overflow-hidden">
      <div className="flex items-end justify-between gap-4 p-4">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">{t('summary.label')}</p>
          <NumberRoll
            value={formatNumber(total.count)}
            className="mt-2 text-[42px] leading-none font-semibold tracking-[-0.035em] text-zinc-900 dark:text-zinc-50"
          />
        </div>
        <p className="indic-relax pb-1 text-right text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
          {team.newThisWeek > 0 ? t('summary.thisWeek', { count: team.newThisWeek }) : t('summary.noneThisWeek')}
        </p>
      </div>

      <dl className="grid grid-cols-2 border-t border-forest-100 dark:border-zinc-900 [&>div:nth-child(even)]:border-l [&>div:nth-child(n+3)]:border-t [&>div]:border-forest-100 dark:[&>div]:border-zinc-900">
        {cells.map((c) => (
          <div key={c.key} className="min-w-0 px-4 py-3">
            <dt className="indic-relax truncate text-xs text-zinc-500 dark:text-zinc-400">{t(`summary.${c.key}`)}</dt>
            <dd className="mt-1 text-xl leading-none font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">{formatNumber(c.value)}</dd>
          </div>
        ))}
      </dl>

      <dl className="grid grid-cols-3 gap-2 border-t border-forest-100 bg-forest-50/50 px-4 py-3 dark:border-zinc-900 dark:bg-zinc-900/30">
        {(
          [
            { key: 'totalCount', value: total.count, cls: 'text-zinc-900 dark:text-zinc-50' },
            { key: 'totalConfirm', value: total.confirmed, cls: 'text-emerald-700 dark:text-emerald-400' },
            { key: 'unpaid', value: total.unpaid, cls: 'text-amber-700 dark:text-amber-400' },
          ] as const
        ).map((s) => (
          <div key={s.key} className="min-w-0">
            <dt className="indic-relax truncate text-xs text-zinc-500 dark:text-zinc-400">{t(`summary.${s.key}`)}</dt>
            <dd className={`mt-1 text-[15px] leading-none font-semibold tabular-nums ${s.cls}`}>{formatNumber(s.value)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
