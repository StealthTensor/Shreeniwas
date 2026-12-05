import { Receipt } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Segmented } from '@/components/ui/segmented'
import { PAYOUT } from '@/data/catalog'
import type { CommissionKind, TdsRow } from '@/data/commission'
import { ratePercent } from '@/lib/format'
import { formatINR } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useTdsDetails } from '@/services/queries'
import { Cell, TotalsCard } from './components/cells'
import { usePayoutDate } from './components/payout-card'
import { QueryBlock, ReportPage } from './components/report-page'
import { ShowMore } from './components/show-more'
import { usePaged } from './lib/range'

type KindFilter = CommissionKind | 'all'
const KINDS: readonly KindFilter[] = ['daily', 'reward', 'all']

function TdsCard({ row }: { row: TdsRow }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  return (
    <article className="overflow-hidden rounded-3xl border border-forest-100 bg-white">
      <div className="flex items-start justify-between gap-3 px-4 pt-3.5 pb-3">
        <div className="min-w-0">
          <p className="indic-relax text-[11px] font-medium text-zinc-500">{t('tds.payoutNumber')}</p>
          <p className="mt-0.5 text-[16px] leading-snug font-semibold tracking-tight text-zinc-900 tabular-nums">{t('payoutNo', { no: row.no })}</p>
        </div>
        <div className="flex min-w-0 flex-col items-end gap-1">
          <p className="indic-relax text-[11px] font-medium text-zinc-500">{t('tds.incomeType')}</p>
          <Badge tone="brand">{t(`common:income.${row.type}`)}</Badge>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-3 border-t border-forest-100 px-4 py-3">
        <Cell label={t('tds.fromDate')}>{date(row.from)}</Cell>
        <Cell label={t('tds.toDate')}>{date(row.to)}</Cell>
      </dl>
      <dl className="grid grid-cols-3 gap-x-3 border-t border-forest-100/70 px-4 py-3">
        <Cell label={t('tds.gross')}>{formatINR(row.gross)}</Cell>
        <Cell label={t('tds.tdsDeducted')}>{formatINR(row.tds)}</Cell>
        <Cell label={t('tds.tdsPct')}>{t('tds.pct', { rate: ratePercent(row.rate) })}</Cell>
      </dl>
    </article>
  )
}

function TdsList({ rows }: { rows: readonly TdsRow[] }) {
  const { t } = useTranslation('commission')
  const [kind, setKind] = useState<KindFilter>('daily')
  const shown = kind === 'all' ? rows : rows.filter((r) => r.kind === kind)
  const { visible, remaining, more } = usePaged(shown, kind)
  const gross = shown.reduce((s, r) => s + r.gross, 0)
  const tds = shown.reduce((s, r) => s + r.tds, 0)

  return (
    <>
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-3 px-1">
          <p className="indic-relax text-xs font-medium text-zinc-500">{t('tds.filterLabel')}</p>
          <span className="shrink-0 text-[13px] text-zinc-500 tabular-nums">{t('tds.count', { count: shown.length })}</span>
        </div>
        <Segmented className="max-w-full whitespace-nowrap" label={t('tds.filterLabel')} value={kind} onChange={setKind} options={KINDS.map((k) => ({ value: k, label: t(`tds.filter.${k}`) }))} />
      </div>
      <TotalsCard
        title={t(`tds.filter.${kind}`)}
        rows={[
          { key: 'gross', label: t('tds.gross'), value: formatINR(gross) },
          { key: 'pct', label: t('tds.tdsPct'), value: t('tds.pct', { rate: ratePercent(PAYOUT.tdsRate) }) },
          { key: 'tds', label: t('tds.tdsDeducted'), value: formatINR(tds), strong: true },
        ]}
        note={t('tds.note')}
      />
      {shown.length === 0 ? (
        <Card className="border-forest-100">
          <EmptyState icon={<Receipt />} title={t('tds.empty')} body={t('tds.emptyBody')} />
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((r) => (
            <TdsCard key={r.id} row={r} />
          ))}
          <ShowMore remaining={remaining} onMore={more} />
        </div>
      )}
    </>
  )
}

export function TdsDetailsPage() {
  const { t } = useTranslation('commission')
  const query = useTdsDetails()
  return (
    <ReportPage title={t('tds.title')} subtitle={t('tds.subtitle')}>
      <motion.div {...enter(0)} className="space-y-4">
        <QueryBlock query={query}>{(rows) => <TdsList rows={rows} />}</QueryBlock>
      </motion.div>
    </ReportPage>
  )
}
