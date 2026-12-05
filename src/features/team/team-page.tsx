import { Users } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { enter } from '@/lib/motion'
import { useTeamSummary } from '@/services/queries'
import { DownlineSection } from './components/downline-section'
import { ExploreGrid } from './components/explore-grid'
import { InviteCard } from './components/invite-card'
import { LegBalanceCard } from './components/leg-balance-card'
import { SummaryCard } from './components/summary-card'
import { TeamHeader } from './components/team-header'

export function TeamPage() {
  const { t } = useTranslation('team')
  const summary = useTeamSummary()

  return (
    <Page tabs>
      <TeamHeader summary={summary.data} />
      <div className="space-y-6 px-4">
        {summary.isError && !summary.data ? (
          <Card>
            <EmptyState
              icon={<Users />}
              title={t('common:errors.loadFailed')}
              action={
                <Button variant="secondary" size="sm" onClick={() => summary.refetch()}>
                  {t('common:actions.retry')}
                </Button>
              }
            />
          </Card>
        ) : (
          <>
            <motion.div {...enter(0)}>{summary.data ? <SummaryCard team={summary.data} /> : <Skeleton className="h-[272px] rounded-3xl" />}</motion.div>
            <motion.div {...enter(1)}>{summary.data ? <LegBalanceCard team={summary.data} /> : <Skeleton className="h-[440px] rounded-3xl" />}</motion.div>
          </>
        )}
        <motion.div {...enter(2)} className="space-y-3">
          <ExploreGrid team={summary.data} />
          <InviteCard />
        </motion.div>
        <motion.div {...enter(3)}>
          <DownlineSection />
        </motion.div>
      </div>
    </Page>
  )
}
