import { Landmark } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { EmptyState } from '@/components/ui/empty-state'
import { Segmented } from '@/components/ui/segmented'
import type { FundRow } from '@/data/commission'
import { enter } from '@/lib/motion'
import { useFundQualification } from '@/services/queries'
import { ReportCard } from './components/cells'
import { usePayoutDate } from './components/payout-card'
import { QueryBlock, ReportPage } from './components/report-page'

/** Portal columns, kept even while empty so members see what the report will hold. */
function FundTable({ rows }: { rows: readonly FundRow[] }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  return (
    <ReportCard>
      <div className="grid grid-cols-2 gap-3 bg-brand px-4 py-2.5 text-[13px] font-semibold text-white">
        <span className="indic-relax leading-snug">{t('funds.name')}</span>
        <span className="indic-relax leading-snug">{t('funds.period')}</span>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={<Landmark />} title={t('funds.empty')} body={t('funds.emptyBody')} />
      ) : (
        <ul className="divide-y divide-forest-100">
          {rows.map((r) => (
            <li key={r.id} className="grid grid-cols-2 gap-3 px-4 py-3 text-[14px]">
              <span className="font-medium text-zinc-900">{r.name}</span>
              <span className="text-zinc-600 tabular-nums">
                {date(r.from)} – {date(r.to)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </ReportCard>
  )
}

export function FundQualificationPage() {
  const { t } = useTranslation('commission')
  const query = useFundQualification()
  return (
    <ReportPage title={t('funds.title')} subtitle={t('funds.subtitle')}>
      <motion.div {...enter(0)} className="space-y-4">
        <div className="space-y-2">
          <p className="indic-relax px-1 text-xs font-medium text-zinc-500">{t('funds.filter')}</p>
          <Segmented label={t('funds.filter')} value="all" onChange={() => undefined} options={[{ value: 'all', label: t('funds.all') }]} />
        </div>
        <QueryBlock query={query}>{(rows) => <FundTable rows={rows} />}</QueryBlock>
      </motion.div>
    </ReportPage>
  )
}
