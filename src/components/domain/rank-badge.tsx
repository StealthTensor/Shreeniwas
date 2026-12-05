import { Crown, Gem, Medal, Sprout, Star, Trophy, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import type { RankId } from '@/types/domain'

const ICON: Record<RankId, LucideIcon> = { starter: Sprout, bronze: Medal, silver: Star, gold: Trophy, diamond: Gem, crown: Crown }

const STYLE: Record<RankId, string> = {
  starter: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
  bronze: 'bg-orange-50 text-orange-800 dark:bg-orange-500/10 dark:text-orange-300',
  silver: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-500/15 dark:text-slate-200 dark:ring-slate-500/20',
  gold: 'bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-200 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
  diamond: 'bg-sky-50 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300',
  crown: 'bg-violet-50 text-violet-800 dark:bg-violet-400/10 dark:text-violet-300',
}

/** Icon colour per rank on the dark green brand surface (member card, pass): silver looks silver, gold looks gold. */
export const RANK_TINT_ON_BRAND: Record<RankId, string> = {
  starter: 'text-lime-200',
  bronze: 'text-orange-300',
  silver: 'text-slate-200',
  gold: 'text-amber-300',
  diamond: 'text-sky-200',
  crown: 'text-violet-200',
}

export function RankIcon({ rank, className }: { rank: RankId; className?: string }) {
  const Icon = ICON[rank]
  return <Icon className={className} strokeWidth={1.75} />
}

export function RankBadge({ rank, className }: { rank: RankId; className?: string }) {
  const { t } = useTranslation('common')
  const Icon = ICON[rank]
  return (
    <span className={cn('inline-flex h-6 items-center gap-1 rounded-full px-2 text-xs font-medium', STYLE[rank], className)}>
      <Icon className="size-3.5" strokeWidth={2} />
      {t(`rank.${rank}`)}
    </span>
  )
}
