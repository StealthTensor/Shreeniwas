import { ArrowRight, Lightbulb } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import type { LegStats, Side, TeamSummary } from '@/types/domain'
import { legBalance } from '../lib/legs'
import { BalanceBar, HATCH } from './balance-bar'

type Row = { key: 'members' | 'active' | 'carry'; pick: (s: LegStats) => number }

const ROWS: readonly Row[] = [
  { key: 'members', pick: (s) => s.count },
  { key: 'active', pick: (s) => s.active },
  { key: 'carry', pick: (s) => s.carryForwardPV },
]

function LegHead({ side, weak }: { side: Side; weak: boolean }) {
  const { t } = useTranslation('team')
  return (
    <span className={cn('inline-flex items-center gap-1.5', side === 'right' && 'flex-row-reverse')}>
      <span className="text-[13px] font-medium text-zinc-900 dark:text-zinc-100">{t(`legs.${side}`)}</span>
      {weak && <span aria-hidden className="size-1.5 rounded-full bg-amber-500" />}
    </span>
  )
}

/** Left vs right: diverging PV bar, a compact comparison table, and the one action that fixes imbalance. */
export function LegBalanceCard({ team }: { team: TeamSummary }) {
  const { t } = useTranslation('team')
  const f = useLocaleFormat()
  const { left, right } = team
  const b = legBalance(left, right)
  const weakWord = t(`common:side.${b.weak}`).toLocaleLowerCase(f.lng)
  const legs = { left, right }

  return (
    <Card pad="lg">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold tracking-tight">{t('legs.title')}</h2>
        {b.balanced ? (
          <Badge tone="positive" dot>
            {t('legs.balanced')}
          </Badge>
        ) : (
          <Badge tone="warning" dot>
            {t(b.weak === 'left' ? 'legs.weakerLeft' : 'legs.weakerRight')}
          </Badge>
        )}
      </div>

      <div className="mt-5 flex items-end justify-between gap-3">
        {(['left', 'right'] as const).map((side) => (
          <div key={side} className={cn('min-w-0', side === 'right' && 'text-right')}>
            <LegHead side={side} weak={!b.balanced && b.weak === side} />
            <p className="mt-1 text-[22px] leading-none font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
              {formatNumber(legs[side].pv)}
              <span className="ml-1 text-[13px] font-medium text-zinc-400 dark:text-zinc-500">{t('common:metric.pv')}</span>
            </p>
          </div>
        ))}
      </div>

      <BalanceBar
        className="mt-3"
        left={left.pv}
        right={right.pv}
        label={t('legs.barLabel', { left: formatNumber(left.pv), right: formatNumber(right.pv) })}
      />

      <div className="mt-2.5 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2 w-3 rounded-full bg-forest-700 dark:bg-zinc-100" />
          {t('legs.matchedKey', { pv: formatNumber(b.matched) })}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className={cn('h-2 w-3 rounded-full', HATCH)} />
          {t('legs.carryKey', { pv: formatNumber(b.gap) })}
        </span>
      </div>

      <table className="mt-5 w-full text-[13px]">
        <caption className="sr-only">{t('legs.tableCaption')}</caption>
        <thead>
          <tr className="text-left text-xs text-zinc-500 dark:text-zinc-400">
            <th scope="col" className="pb-2 font-normal">
              <span className="sr-only">{t('legs.metric')}</span>
            </th>
            <th scope="col" className="w-24 pb-2 text-right font-medium">
              {t('common:side.left')}
            </th>
            <th scope="col" className="w-24 pb-2 text-right font-medium">
              {t('common:side.right')}
            </th>
          </tr>
        </thead>
        <tbody className="[&>tr+tr]:border-t [&>tr+tr]:border-zinc-100 dark:[&>tr+tr]:border-zinc-900">
          {ROWS.map((row) => (
            <tr key={row.key}>
              <th scope="row" className="py-2 text-left font-normal text-zinc-500 dark:text-zinc-400">
                {t(`legs.rows.${row.key}`)}
              </th>
              {(['left', 'right'] as const).map((side) => (
                <td
                  key={side}
                  className="py-2 text-right font-medium text-zinc-900 tabular-nums dark:text-zinc-100"
                >
                  {formatNumber(row.pick(legs[side]))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 rounded-2xl bg-zinc-100/70 p-3.5 dark:bg-zinc-900/60">
        <p className="indic-relax flex items-start gap-2.5 text-[13px] text-zinc-700 dark:text-zinc-300">
          <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" strokeWidth={1.75} />
          <span>
            {b.gap === 0
              ? t('legs.tipEven', { pv: formatNumber(b.matched) })
              : t(b.balanced ? 'legs.tipNear' : 'legs.tip', { side: weakWord, pv: formatNumber(b.gap), matched: formatNumber(b.matched) })}
          </span>
        </p>
        <Link
          to={`/app/team/join?position=${b.weak}`}
          onClick={() => tick()}
          className="mt-2 ml-6.5 inline-flex min-h-11 items-center gap-1 text-[13px] font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
        >
          {t('legs.addTo', { side: weakWord })}
          <ArrowRight className="size-3.5" strokeWidth={2} />
        </Link>
      </div>
    </Card>
  )
}
