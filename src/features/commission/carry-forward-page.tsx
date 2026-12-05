import { Redo2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import type { PvDay } from '@/data/commission'
import { formatNumber } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useCarryForward } from '@/services/queries'
import { LegTable } from './components/leg-table'
import { usePayoutDate } from './components/payout-card'
import { RangeFilter } from './components/range-filter'
import { QueryBlock, ReportPage } from './components/report-page'
import { ShowMore } from './components/show-more'
import { inRange, usePaged, useRange } from './lib/range'

function CurrentCarry({ latest }: { latest: PvDay | undefined }) {
  const { t } = useTranslation('commission')
  const cf = latest?.flow.cf ?? { left: 0, right: 0 }
  return (
    <section className="surface-brand relative overflow-hidden rounded-3xl px-5 py-4 text-white">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[14px] font-semibold">{t('carry.now')}</h2>
        {latest && <p className="text-xs text-white/75 tabular-nums">{t('carry.after', { no: latest.no })}</p>}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2.5">
        {(['left', 'right'] as const).map((leg) => (
          <div key={leg} className="rounded-2xl bg-white/10 px-3.5 py-3 ring-1 ring-white/15">
            <dt className="text-xs text-white/75">{t(`legs.${leg}`)}</dt>
            <dd className="mt-0.5 text-[24px] leading-tight font-semibold tracking-tight tabular-nums">{t('pv', { pv: formatNumber(cf[leg]) })}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function CarryCard({ day }: { day: PvDay }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  const { flow } = day
  return (
    <article className="overflow-hidden rounded-3xl border border-forest-100 bg-white">
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-2">
        <div className="min-w-0">
          <p className="text-[16px] leading-snug font-semibold tracking-tight text-zinc-900 tabular-nums">{t('payoutNo', { no: day.no })}</p>
          <p className="text-[13px] text-zinc-500 tabular-nums">{date(day.date)}</p>
        </div>
        <span className="shrink-0 rounded-full bg-forest-50 px-2.5 py-1 text-xs font-semibold text-forest-800 tabular-nums">
          {t('carry.matched', { pv: formatNumber(flow.matched) })}
        </span>
      </div>
      <div className="px-4 pb-3">
        <LegTable
          rows={[
            { key: 'bf', label: t('carry.bf'), left: flow.bf.left, right: flow.bf.right },
            { key: 'new', label: t('carry.new'), left: flow.fresh.left, right: flow.fresh.right },
            { key: 'total', label: t('carry.total'), left: flow.total.left, right: flow.total.right },
            { key: 'cf', label: t('carry.cf'), left: flow.cf.left, right: flow.cf.right, strong: true },
          ]}
        />
      </div>
    </article>
  )
}

function CarryList({ days }: { days: readonly PvDay[] }) {
  const { t } = useTranslation('commission')
  const [range, setRange] = useRange('7d')
  const rows = days.filter((d) => inRange(d.date, range))
  const { visible, remaining, more } = usePaged(rows, range)
  return (
    <>
      <CurrentCarry latest={days[0]} />
      <RangeFilter value={range} onChange={setRange} trailing={t('carry.count', { count: rows.length })} />
      {rows.length === 0 ? (
        <Card className="border-forest-100">
          <EmptyState icon={<Redo2 />} title={t('carry.empty')} body={t('carry.emptyBody')} />
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((d) => (
            <CarryCard key={d.no} day={d} />
          ))}
          <ShowMore remaining={remaining} onMore={more} />
        </div>
      )}
    </>
  )
}

export function CarryForwardPage() {
  const { t } = useTranslation('commission')
  const query = useCarryForward()
  return (
    <ReportPage title={t('carry.title')} subtitle={t('carry.explainer')}>
      <motion.div {...enter(0)} className="space-y-4">
        <QueryBlock query={query} skeleton={<Skeleton className="h-[140px] rounded-3xl" />}>
          {(days) => <CarryList days={days} />}
        </QueryBlock>
      </motion.div>
    </ReportPage>
  )
}
