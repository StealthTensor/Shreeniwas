import { UserRound, UserX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useDownlineMember } from '@/services/queries'
import { MemberProfile } from './member/member-profile'

function ProfileSkeleton() {
  return (
    <div className="space-y-5 px-4">
      <div className="flex flex-col items-center pt-2">
        <Skeleton className="size-20 rounded-full" />
        <Skeleton className="mt-4 h-6 w-44" />
        <Skeleton className="mt-2 h-4 w-28" />
        <Skeleton className="mt-3 h-6 w-36 rounded-full" />
      </div>
      <Skeleton className="h-[76px] rounded-3xl" />
      <Skeleton className="h-[188px] rounded-3xl" />
      <Skeleton className="h-[212px] rounded-3xl" />
    </div>
  )
}

export function MemberPage() {
  const { t } = useTranslation('team')
  const { memberId = '' } = useParams()
  const { data, isPending, isError, refetch } = useDownlineMember(memberId)

  return (
    <Page>
      <PageHeader title={data?.name ?? t('member.title')} backTo="/app/team" />
      {isPending && <ProfileSkeleton />}

      {isError && (
        <div className="px-4 pt-6">
          <Card>
            <EmptyState
              icon={<UserRound />}
              title={t('common:errors.loadFailed')}
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch()}>
                  {t('common:actions.retry')}
                </Button>
              }
            />
          </Card>
        </div>
      )}

      {data === null && (
        <div className="px-4 pt-6">
          <Card>
            <EmptyState
              icon={<UserX />}
              title={t('member.notFoundTitle')}
              body={t('member.notFoundBody', { id: memberId })}
              action={
                <ButtonLink to="/app/team" variant="secondary" size="sm">
                  {t('member.backToTeam')}
                </ButtonLink>
              }
            />
          </Card>
        </div>
      )}

      {data && <MemberProfile m={data} />}
    </Page>
  )
}
