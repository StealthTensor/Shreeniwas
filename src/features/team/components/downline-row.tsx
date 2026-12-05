import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { RankIcon } from '@/components/domain/rank-badge'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import type { DownlineMember, RankId } from '@/types/domain'
import { PAYMENT_TONE, paymentOf } from '../lib/purchase'

/** Same hues as the shared RankBadge, as an icon-only chip so names keep their room. */
const RANK_CHIP: Record<RankId, string> = {
  starter: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  bronze: 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300',
  silver: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-200',
  gold: 'bg-amber-50 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300',
  diamond: 'bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300',
  crown: 'bg-violet-50 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300',
}

function RankChip({ rank }: { rank: RankId }) {
  const { t } = useTranslation('common')
  return (
    <span title={t(`rank.${rank}`)} className={cn('inline-flex size-5 shrink-0 items-center justify-center rounded-full', RANK_CHIP[rank])}>
      <RankIcon rank={rank} className="size-3" />
      <span className="sr-only">{t(`rank.${rank}`)}</span>
    </span>
  )
}

/** "DOJ 28 Nov 26" — label muted, value in ink, kept together when the line wraps. */
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <span className="whitespace-nowrap">
      <span className="text-zinc-500 dark:text-zinc-400">{label}</span> <span className="font-medium text-zinc-700 tabular-nums dark:text-zinc-300">{value}</span>
    </span>
  )
}

interface DownlineRowProps {
  m: DownlineMember
  /** Generation view: show who sponsored them instead of the binary leg. */
  showSponsor?: boolean
}

/**
 * One downline member with the portal's My Downline columns: ID, position, joining /
 * current package, Paid / Unpaid, DOJ and Confirm Date. Level is the group heading.
 */
export function DownlineRow({ m, showSponsor }: DownlineRowProps) {
  const { t } = useTranslation('team')
  const f = useLocaleFormat()
  const payment = paymentOf(m)
  const short = { day: 'numeric', month: 'short', year: '2-digit' } as const
  const upgraded = m.currentPackageId !== m.packageId

  return (
    <Link
      to={`/app/team/members/${m.memberId}`}
      onClick={() => tick()}
      className="group flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150 active:bg-zinc-100 active:duration-0 dark:active:bg-zinc-900"
    >
      <Avatar name={m.name} hue={m.avatarHue} status={m.status} size="md" />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className={cn('truncate text-[15px] leading-snug font-medium', m.status === 'inactive' ? 'text-zinc-500 dark:text-zinc-400' : 'text-zinc-900 dark:text-zinc-100')}>
            {m.name}
          </span>
          {m.rank !== 'starter' && <RankChip rank={m.rank} />}
          {m.isDirect && (
            <span className="shrink-0 rounded-full bg-sky-50 px-1.5 py-px text-[11px] font-medium text-sky-700 dark:bg-sky-500/10 dark:text-sky-400">
              {t('list.direct')}
            </span>
          )}
          <Badge tone={PAYMENT_TONE[payment]} size="sm" className="ml-auto">
            {t(`payment.${payment}`)}
          </Badge>
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-zinc-500 dark:text-zinc-400">
          <span className="font-mono text-[12px]">{m.memberId}</span>
          <span className="px-1">·</span>
          {showSponsor ? t('list.sponsorId', { id: m.sponsorMemberId }) : t('list.position', { side: t(`common:side.${m.side}`) })}
        </span>
        <span className="mt-1 block truncate text-[13px] text-zinc-700 dark:text-zinc-300">
          {t(`join.packages.${m.currentPackageId}.name`)}
          {upgraded && <span className="text-zinc-500 dark:text-zinc-400"> · {t('list.upgraded')}</span>}
        </span>
        <span className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[12px]">
          <Fact label={t('list.doj')} value={f.date(m.joinedAt, short)} />
          <Fact label={t('list.confirmDate')} value={m.confirmedAt ? f.date(m.confirmedAt, short) : '—'} />
        </span>
      </span>
    </Link>
  )
}
