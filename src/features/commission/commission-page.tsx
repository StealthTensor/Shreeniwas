import { Landmark } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { IconLink } from '@/components/ui/icon-button'
import { SectionHeader } from '@/components/ui/section'
import { Skeleton } from '@/components/ui/skeleton'
import { enter } from '@/lib/motion'
import { useDashboard, useMember } from '@/services/queries'
import { IncomeCard, IncomeCardSkeleton } from './components/income-card'
import { RecentPayouts } from './components/recent-payouts'
import { CommissionReportMenu } from './components/report-menu'

function Header() {
  const { t } = useTranslation('commission')
  const { data: member } = useMember()
  return (
    <header className="flex items-end gap-3 px-5 pt-[max(env(safe-area-inset-top),14px)] pb-4">
      <div className="min-w-0 flex-1">
        {member ? (
          <p className="truncate text-[13px] text-zinc-500 tabular-nums">
            {member.firstName} {member.lastName} · <span className="font-mono text-xs tracking-tight">{member.memberId}</span>
          </p>
        ) : (
          <Skeleton className="h-3.5 w-36" />
        )}
        <h1 className="mt-0.5 text-[28px] leading-tight font-semibold tracking-tight text-zinc-900">{t('common:nav.wallet')}</h1>
      </div>
      <IconLink to="/app/account/bank" label={t('income.bank')} variant="outline" icon={<Landmark className="size-5" strokeWidth={1.75} />} />
    </header>
  )
}

/** My Commission tab: income received (paid straight to the bank), the portal's six reports, latest payouts. */
export function CommissionPage() {
  const { t } = useTranslation('commission')
  const dashboard = useDashboard()

  return (
    <Page tabs>
      <Header />
      <div className="space-y-6 px-4">
        <motion.div {...enter(0)}>{dashboard.data ? <IncomeCard data={dashboard.data} /> : <IncomeCardSkeleton />}</motion.div>
        <motion.div {...enter(1)}>
          <CommissionReportMenu dashboard={dashboard.data} />
        </motion.div>
        <motion.section {...enter(2)} className="space-y-3">
          <SectionHeader title={t('recent.title')} action={{ label: t('common:actions.seeAll'), to: '/app/commission/ledger' }} />
          <RecentPayouts limit={5} />
        </motion.section>
      </div>
    </Page>
  )
}
