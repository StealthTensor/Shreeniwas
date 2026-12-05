import { Trophy } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { enter } from '@/lib/motion'
import { useDashboard } from '@/services/queries'
import { MatchedExplainer } from './rank/matched-explainer'
import { RankHero } from './rank/rank-hero'
import { RankLadder } from './rank/rank-ladder'

export function RankPage() {
  const { t } = useTranslation('team')
  const { data, isPending, isError, refetch } = useDashboard()
  const progress = data?.rankProgress

  return (
    <Page>
      <PageHeader title={t('rank.title')} backTo="/app/team" />
      <div className="space-y-4 px-4 pt-1">
        {isPending && (
          <>
            <Skeleton className="h-[440px] rounded-3xl" />
            <Skeleton className="h-[280px] rounded-3xl" />
          </>
        )}
        {isError && !data && (
          <Card>
            <EmptyState
              icon={<Trophy />}
              title={t('common:errors.loadFailed')}
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch()}>
                  {t('common:actions.retry')}
                </Button>
              }
            />
          </Card>
        )}
        {progress && (
          <>
            <motion.div {...enter(0)}>
              <RankHero progress={progress} />
            </motion.div>
            <motion.div {...enter(1)}>
              <MatchedExplainer progress={progress} />
            </motion.div>
            <motion.div {...enter(2)}>
              <RankLadder progress={progress} />
            </motion.div>
          </>
        )}
      </div>
    </Page>
  )
}
