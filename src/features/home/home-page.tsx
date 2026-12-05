import { Bell, ShieldAlert } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BioMileagerLogo, BrandLogo } from '@/components/brand/logo'
import { Page } from '@/components/layout/page'
import { PortalMenu } from '@/components/layout/portal-menu'
import { Avatar } from '@/components/ui/avatar'
import { IconLink } from '@/components/ui/icon-button'
import { SectionHeader } from '@/components/ui/section'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { enter } from '@/lib/motion'
import { useMemberPhoto } from '@/hooks/use-member-photo'
import { useDashboard, useFeed, useMember, useNotifications, useTeamSummary } from '@/services/queries'
import { IncomeCard, IncomeCardSkeleton } from '@/features/commission/components/income-card'
import { RecentPayouts } from '@/features/commission/components/recent-payouts'
import { FeedStrip } from './feed-strip'
import { OfferPopup } from './offer-popup'
import { CommissionCard } from './commission-card'
import { QuickActions } from './quick-actions'
import { RankCard } from './rank-card'
import { MemberSection } from './member-section'
import { OrderSection } from './order-section'
import { StatsGrid } from './stats-grid'
import { TeamCard } from './team-card'

/** Business is closed daily and paid next day, so figures are as of the end of yesterday. */
function lastBusinessDay(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString()
}

function Header() {
  const { t } = useTranslation('home')
  const { data: member } = useMember()
  const { data: notifications } = useNotifications()
  const unread = notifications?.filter((n) => !n.read).length ?? 0
  const name = member ? `${member.firstName} ${member.lastName}` : ''
  const photo = useMemberPhoto()

  return (
    <header className="px-4 pt-[max(env(safe-area-inset-top),12px)] pb-4">
      <div className="mb-3 flex items-center justify-between gap-4 border-b border-forest-900/[0.07] pb-3">
        <BrandLogo className="w-[158px]" />
        <BioMileagerLogo className="w-[68px]" />
      </div>
      <div className="flex items-center gap-2.5">
        <PortalMenu />
        <Link to="/app/account/profile" aria-label={name || t('common:nav.account')} className="rounded-full">
          {member ? <Avatar name={name} hue={member.avatarHue} size="md" src={photo} /> : <Skeleton className="size-10 rounded-full" />}
        </Link>
        <div className="min-w-0 flex-1">
          <p className="indic-relax truncate text-[13px] text-zinc-500">{t('welcome')}</p>
          {member ? (
            <p className="truncate text-[16px] leading-tight font-semibold tracking-tight">{name}</p>
          ) : (
            <Skeleton className="mt-1 h-4 w-24" />
          )}
        </div>
        <IconLink
          to="/app/notifications"
          label={t('notifications:title')}
          variant="outline"
          icon={<Bell className="size-5" strokeWidth={1.75} />}
          badge={unread || undefined}
        />
      </div>
    </header>
  )
}

function KycBanner() {
  const { t } = useTranslation('home')
  const { data: member } = useMember()
  if (!member || member.kyc === 'verified') return null
  return (
    <Link
      to="/app/account/kyc"
      className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/[0.07] dark:text-amber-200"
    >
      <ShieldAlert className="size-5 shrink-0" strokeWidth={1.75} />
      <span className="indic-relax flex-1">{t('kycPending')}</span>
      <span className="font-semibold">{t('kycAction')}</span>
    </Link>
  )
}

export function HomePage() {
  const { t } = useTranslation('home')
  const dashboard = useDashboard()
  const team = useTeamSummary()
  const feed = useFeed()
  const f = useLocaleFormat()

  return (
    <Page tabs>
      <OfferPopup />
      <Header />
      <div className="space-y-6 px-4">
        <motion.div {...enter(0)}>{dashboard.data ? <IncomeCard data={dashboard.data} /> : <IncomeCardSkeleton />}</motion.div>

        <motion.div {...enter(1)} className="space-y-4">
          <KycBanner />
          <QuickActions />
        </motion.div>

        <motion.section {...enter(2)} aria-labelledby="stats-title" className="space-y-3">
          <div className="px-1">
            <h2 id="stats-title" className="text-[15px] font-semibold tracking-tight">
              {t('stats.title')}
            </h2>
            {dashboard.data && (
              <p className="mt-0.5 text-xs text-zinc-500 tabular-nums">
                {t('bizUpdated', { date: f.date(lastBusinessDay(), { day: '2-digit', month: 'short', year: 'numeric' }) })} · {t('inr')}
              </p>
            )}
          </div>
          <StatsGrid />
        </motion.section>

        <motion.div {...enter(3)} className="space-y-3">
          <MemberSection />
          <OrderSection />
        </motion.div>

        <motion.div {...enter(3)}>
          {dashboard.data ? <CommissionCard data={dashboard.data} /> : <Skeleton className="h-[320px] rounded-3xl" />}
        </motion.div>

        <motion.section {...enter(4)} aria-label={t('team.title')} className="space-y-3">
          {team.data ? <TeamCard team={team.data} /> : <Skeleton className="h-[260px] rounded-3xl" />}
          {dashboard.data ? <RankCard progress={dashboard.data.rankProgress} /> : <Skeleton className="h-[108px] rounded-3xl" />}
        </motion.section>

        <motion.section {...enter(5)} className="space-y-3">
          <SectionHeader title={t('payouts.title')} action={{ label: t('common:actions.seeAll'), to: '/app/commission/ledger' }} />
          <RecentPayouts />
        </motion.section>

        {feed.data && feed.data.length > 0 && (
          <motion.section {...enter(6)} className="space-y-3">
            <SectionHeader title={t('feed.title')} action={{ label: t('common:actions.seeAll'), to: '/app/account/news' }} />
            <FeedStrip items={feed.data} />
          </motion.section>
        )}
      </div>
    </Page>
  )
}
