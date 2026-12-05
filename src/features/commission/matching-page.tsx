import { ChevronRight, GitMerge } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { MATCHING_RATE_PER_PV, type PvDay } from '@/data/commission'
import { formatINR, formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { enter } from '@/lib/motion'
import { useMatchingIncome } from '@/services/queries'
import { Cell, TotalsCard } from './components/cells'
import { usePayoutDate } from './components/payout-card'
import { RangeFilter } from './components/range-filter'
import { QueryBlock, ReportPage } from './components/report-page'
import { ShowMore } from './components/show-more'
import { inRange, usePaged, useRange } from './lib/range'

function DayCard({ day }: { day: PvDay }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  const { flow } = day
  return (
    <Link
      to={`/app/commission/ledger/${day.no}`}
      onClick={() => tick()}
      className="block overflow-hidden rounded-3xl border border-forest-100 bg-white transition-transform duration-150 ease-out-quint active:scale-[0.99] active:duration-0"
    >
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3">
        <div className="min-w-0">
          <p className="indic-relax text-[11px] font-medium text-zinc-500">{t('matching.date')}</p>
          <p className="mt-0.5 text-[16px] leading-snug font-semibold tracking-tight text-zinc-900 tabular-nums">{date(day.date)}</p>
          <p className="text-[13px] text-zinc-500 tabular-nums">{t('payoutNo', { no: day.no })}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="indic-relax text-[11px] font-medium text-zinc-500">{t('matching.income')}</p>
          <p className="mt-0.5 text-[18px] leading-snug font-semibold tracking-tight text-forest-800 tabular-nums">{formatINR(day.income)}</p>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-x-3 gap-y-2.5 border-t border-forest-100 px-4 py-3">
        <Cell label={t('matching.leftPv')}>{formatNumber(flow.total.left)}</Cell>
        <Cell label={t('matching.rightPv')}>{formatNumber(flow.total.right)}</Cell>
        <Cell label={t('matching.matchedPv')}>
          <span className="font-semibold text-forest-800">{formatNumber(flow.matched)}</span>
        </Cell>
      </dl>
      <div className="flex items-center justify-between gap-3 border-t border-forest-100 bg-forest-50 px-4 py-2.5 text-[13px] text-forest-900 tabular-nums">
        <span className="min-w-0 truncate">
          {formatNumber(flow.matched)} × {formatINR(MATCHING_RATE_PER_PV)} = {formatINR(day.income)}
        </span>
        <span className="flex shrink-0 items-center gap-0.5 font-semibold text-forest-800">
          {t('cols.viewStatement')}
          <ChevronRight className="size-4" strokeWidth={2} />
        </span>
      </div>
    </Link>
  )
}

function MatchingList({ days }: { days: readonly PvDay[] }) {
  const { t } = useTranslation('commission')
  const [range, setRange] = useRange('30d')
  const rows = days.filter((d) => inRange(d.date, range))
  const { visible, remaining, more } = usePaged(rows, range)
  const matched = rows.reduce((s, d) => s + d.flow.matched, 0)
  const income = rows.reduce((s, d) => s + d.income, 0)

  return (
    <>
      <RangeFilter value={range} onChange={setRange} trailing={t('matching.count', { count: rows.length })} />
      <TotalsCard
        title={t(`range.${range}`)}
        rows={[
          { key: 'matched', label: t('matching.totalMatched'), value: t('pv', { pv: formatNumber(matched) }) },
          { key: 'rate', label: t('matching.rate'), value: t('matching.rateValue', { rate: formatINR(MATCHING_RATE_PER_PV) }) },
          { key: 'income', label: t('matching.totalIncome'), value: formatINR(income), strong: true },
        ]}
        note={t('matching.gross')}
      />
      {rows.length === 0 ? (
        <Card className="border-forest-100">
          <EmptyState icon={<GitMerge />} title={t('matching.empty')} body={t('matching.emptyBody')} />
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((d) => (
            <DayCard key={d.no} day={d} />
          ))}
          <ShowMore remaining={remaining} onMore={more} />
        </div>
      )}
    </>
  )
}

export function MatchingBonusPage() {
  const { t } = useTranslation('commission')
  const query = useMatchingIncome()
  return (
    <ReportPage title={t('matching.title')} subtitle={t('matching.subtitle')}>
      <motion.div {...enter(0)} className="space-y-4">
        <p className="indic-relax rounded-3xl border border-forest-200 bg-forest-50 px-4 py-3 text-[13px] leading-relaxed text-forest-900">
          {t('matching.explainer', { rate: formatINR(MATCHING_RATE_PER_PV) })}
        </p>
        <QueryBlock query={query}>{(days) => <MatchingList days={days} />}</QueryBlock>
      </motion.div>
    </ReportPage>
  )
}
