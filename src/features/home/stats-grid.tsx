import { Award, BadgeCheck, IndianRupee, Medal, Package, Redo2, UserCheck, Users, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { rankById } from '@/data/catalog'
import { formatDate, formatINR, formatNumber } from '@/lib/format'
import { useDashboard, useMember, useOrders, useTeamSummary } from '@/services/queries'
import type { KycStatus } from '@/types/domain'

const OPEN_ORDER = new Set(['placed', 'packed', 'shipped'])
const KYC_TONE: Record<KycStatus, string> = {
  verified: 'text-forest-700',
  pending: 'text-amber-700',
  rejected: 'text-rose-700',
  not_submitted: 'text-amber-700',
}

interface TileProps {
  label: string
  icon: LucideIcon
  to: string
  children: ReactNode
}

/** One "Common Statistics" tile, laid out like the portal: icon + value on white, label on a green band. */
function Tile({ label, icon: Icon, to, children }: TileProps) {
  return (
    <Link
      to={to}
      className="flex flex-col overflow-hidden rounded-2xl border border-forest-100 bg-white transition-transform duration-150 ease-out-quint active:scale-[0.98] active:duration-0"
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-2 px-3 pt-3.5 pb-3 text-center">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
          <Icon className="size-[18px]" strokeWidth={1.75} />
        </span>
        <div className="indic-relax w-full text-[15px] leading-tight font-semibold tracking-tight [overflow-wrap:anywhere] tabular-nums">{children}</div>
      </div>
      <p className="indic-relax bg-forest-100/70 px-3 py-1.5 text-center text-[11.5px] leading-snug font-semibold text-forest-800">{label}</p>
    </Link>
  )
}

/** The portal's Dashboard › Common Statistics, same tiles and names, two per row. */
export function StatsGrid() {
  const { t, i18n } = useTranslation('home')
  const member = useMember().data
  const team = useTeamSummary().data
  const dashboard = useDashboard().data
  const orders = useOrders().data

  if (!member || !team || !dashboard) {
    return (
      <div className="grid grid-cols-2 gap-2.5">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-[106px] rounded-2xl" />
        ))}
      </div>
    )
  }

  const reward = rankById(member.rank).reward
  const pendingOrders = orders?.filter((o) => OPEN_ORDER.has(o.status)).length ?? 0
  // Paid = joining kit bought (has a confirm date), same count as My Downline.
  const paid = team.left.confirmed + team.right.confirmed
  const paidOn = formatDate(member.activatedAt, i18n.language, { day: '2-digit', month: '2-digit', year: 'numeric' })

  return (
    <div className="grid grid-cols-2 gap-2.5">
      <Tile label={t('stats.myStatus')} icon={UserCheck} to="/app/account/profile">
        {member.status === 'active' ? t('stats.paidOn', { date: paidOn }) : t(`common:status.${member.status}`)}
      </Tile>
      <Tile label={t('stats.kyc')} icon={BadgeCheck} to="/app/account/kyc">
        <span className={KYC_TONE[member.kyc]}>{t(`common:kycStatus.${member.kyc}`)}</span>
      </Tile>
      <Tile label={t('stats.downline', { count: team.total })} icon={Users} to="/app/team">
        <span className="flex justify-center gap-4">
          <span>
            {formatNumber(team.total)}
            <span className="block text-[11px] font-medium text-zinc-500">{t('stats.total')}</span>
          </span>
          <span>
            {formatNumber(paid)}
            <span className="block text-[11px] font-medium text-zinc-500">{t('stats.paid')}</span>
          </span>
          <span className="text-amber-700 dark:text-amber-400">
            {formatNumber(team.total - paid)}
            <span className="block text-[11px] font-medium text-zinc-500">{t('stats.unpaid')}</span>
          </span>
        </span>
      </Tile>
      <Tile label={t('stats.income')} icon={IndianRupee} to="/app/commission/ledger">
        {formatINR(dashboard.totalEarned)}
      </Tile>
      <Tile label={t('stats.rank')} icon={Medal} to="/app/rank">
        {t(`common:rank.${member.rank}`)}
      </Tile>
      <Tile label={t('stats.award')} icon={Award} to="/app/rank">
        {reward.amount > 0 ? t(`rank.rewardKind.${reward.kind}`, { amount: formatINR(reward.amount) }) : '—'}
      </Tile>
      <Tile label={t('stats.carryForward')} icon={Redo2} to="/app/commission/carry-forward">
        {t('stats.carryValue', { left: formatNumber(team.left.carryForwardPV), right: formatNumber(team.right.carryForwardPV) })}
      </Tile>
      <Tile label={t('stats.pendingOrder')} icon={Package} to="/app/orders">
        {formatNumber(pendingOrders)}
      </Tile>
    </div>
  )
}
