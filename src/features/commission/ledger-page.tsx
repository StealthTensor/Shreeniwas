import { FileText } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import type { Payout } from '@/data/commission'
import { formatINR } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useCommissionLedger, useMember } from '@/services/queries'
import { TotalsCard } from './components/cells'
import { PayoutCard } from './components/payout-card'
import { RangeFilter } from './components/range-filter'
import { QueryBlock, ReportPage } from './components/report-page'
import { ShowMore } from './components/show-more'
import { inRange, usePaged, useRange } from './lib/range'

function totals(payouts: readonly Payout[]) {
  return payouts.reduce(
    (s, p) => ({
      income: s.income + p.totalIncome,
      deduction: s.deduction + p.totalDeduction,
      bf: s.bf + p.bfAmount,
      cf: s.cf + p.cfAmount,
      net: s.net + p.netAmount,
    }),
    { income: 0, deduction: 0, bf: 0, cf: 0, net: 0 },
  )
}

function MemberLine() {
  const { data: member } = useMember()
  if (!member) return <Skeleton className="h-4 w-44" />
  return (
    <p className="px-1 text-[13px] text-zinc-500">
      {member.firstName} {member.lastName} · <span className="font-mono text-xs tracking-tight">{member.memberId}</span>
    </p>
  )
}

function Ledger({ payouts }: { payouts: readonly Payout[] }) {
  const { t } = useTranslation('commission')
  const [range, setRange] = useRange('30d')
  const rows = payouts.filter((p) => inRange(p.startDate, range))
  const { visible, remaining, more } = usePaged(rows, range)
  const sum = totals(rows)

  return (
    <>
      <RangeFilter value={range} onChange={setRange} trailing={t('ledger.count', { count: rows.length })} />
      {rows.length === 0 ? (
        <Card className="border-forest-100">
          <EmptyState icon={<FileText />} title={t('ledger.empty')} body={t('ledger.emptyBody')} />
        </Card>
      ) : (
        <>
          <div className="space-y-3">
            {visible.map((p, i) => (
              <PayoutCard key={p.id} payout={p} srNo={i + 1} />
            ))}
          </div>
          <ShowMore remaining={remaining} onMore={more} />
          <TotalsCard
            title={t('ledger.totals')}
            rows={[
              { key: 'income', label: t('cols.totalIncome'), value: formatINR(sum.income) },
              { key: 'deduction', label: t('cols.totalDeduction'), value: formatINR(sum.deduction) },
              { key: 'bf', label: t('cols.bf'), value: formatINR(sum.bf) },
              { key: 'cf', label: t('cols.cf'), value: formatINR(sum.cf) },
              { key: 'net', label: t('cols.net'), value: formatINR(sum.net), strong: true },
            ]}
          />
        </>
      )}
    </>
  )
}

export function CommissionLedgerPage() {
  const { t } = useTranslation('commission')
  const ledger = useCommissionLedger()
  return (
    <ReportPage title={t('ledger.title')} subtitle={t('ledger.subtitle')}>
      <motion.div {...enter(0)} className="space-y-4">
        <MemberLine />
        <QueryBlock query={ledger}>{(payouts) => <Ledger payouts={payouts} />}</QueryBlock>
      </motion.div>
    </ReportPage>
  )
}
