import { ChevronRight, Lightbulb } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cardSurface } from '@/components/ui/card'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import type { LegStats, Side, TeamSummary } from '@/types/domain'

/** Legs within 5% of each other count as balanced. */
const BALANCE_TOLERANCE = 0.05

function Leg({ side, stats, weaker }: { side: Side; stats: LegStats; weaker: boolean }) {
  const { t } = useTranslation('home')
  return (
    <div className={cn('rounded-2xl p-3.5', weaker ? 'bg-amber-50/70 dark:bg-amber-400/[0.06]' : 'bg-zinc-100/70 dark:bg-zinc-900/60')}>
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t(side === 'left' ? 'team.left' : 'team.right')}</p>
      <p className="mt-1.5 text-2xl leading-none font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
        {formatNumber(stats.count)}
      </p>
      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{t('team.active', { count: stats.active })}</p>
      <p className="mt-3 text-[13px] font-medium text-zinc-800 tabular-nums dark:text-zinc-200">{t('common:units.pv', { value: formatNumber(stats.pv) })}</p>
    </div>
  )
}

export function TeamCard({ team }: { team: TeamSummary }) {
  const { t } = useTranslation('home')
  const f = useLocaleFormat()
  const { left, right } = team
  const gap = Math.abs(left.pv - right.pv)
  const balanced = gap <= Math.max(left.pv, right.pv) * BALANCE_TOLERANCE
  const weakSide: Side = left.pv < right.pv ? 'left' : 'right'
  const sideWord = t(`common:side.${weakSide}`).toLocaleLowerCase(f.lng)

  return (
    <Link to="/app/team" onClick={() => tick()} className={cn(cardSurface, 'group block p-4 transition-colors duration-150 hover:bg-zinc-50/60 dark:hover:bg-zinc-900/40')}>
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold tracking-tight">{t('team.title')}</h2>
        <span className="inline-flex items-center gap-0.5 text-sm text-zinc-500 transition-colors group-hover:text-zinc-900 dark:text-zinc-400 dark:group-hover:text-zinc-100">
          {t('common:units.members', { count: team.total })}
          <ChevronRight className="size-4" strokeWidth={1.75} />
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <Leg side="left" stats={left} weaker={!balanced && weakSide === 'left'} />
        <Leg side="right" stats={right} weaker={!balanced && weakSide === 'right'} />
      </div>

      <p className="indic-relax mt-3 flex items-start gap-2 text-[13px] text-zinc-600 dark:text-zinc-400">
        <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" strokeWidth={1.75} />
        {balanced ? t('team.balanced') : t('team.weakLeg', { side: sideWord, pv: formatNumber(gap) })}
      </p>
    </Link>
  )
}
