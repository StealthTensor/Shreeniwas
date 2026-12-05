import { Check, Lock } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { RankIcon } from '@/components/domain/rank-badge'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { RANKS, rankById } from '@/data/catalog'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'
import { EASE_OUT } from '@/lib/motion'
import type { Dashboard, Rank } from '@/types/domain'
import { RewardIcon } from './reward'

type State = 'achieved' | 'current' | 'next' | 'locked'

function stateOf(rank: Rank, currentOrder: number): State {
  if (rank.order < currentOrder) return 'achieved'
  if (rank.order === currentOrder) return 'current'
  return rank.order === currentOrder + 1 ? 'next' : 'locked'
}

function Node({ rank, state }: { rank: Rank; state: State }) {
  return (
    <span
      className={cn(
        'relative z-10 flex size-9 items-center justify-center rounded-full',
        state === 'achieved' && 'bg-emerald-500 text-white dark:bg-emerald-500',
        state === 'current' && 'bg-amber-50 text-amber-700 ring-2 ring-amber-500 ring-offset-2 ring-offset-white dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400 dark:ring-offset-zinc-950',
        state === 'next' && 'border border-zinc-300 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300',
        state === 'locked' && 'border border-zinc-200 bg-zinc-50 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-600',
      )}
    >
      {state === 'achieved' && <Check className="size-4" strokeWidth={2.75} />}
      {(state === 'current' || state === 'next') && <RankIcon rank={rank.id} className="size-4" />}
      {state === 'locked' && <Lock className="size-3.5" strokeWidth={2} />}
    </span>
  )
}

/** Vertical journey Starter → Crown. The rail fills green for done, amber for the climb in progress. */
export function RankLadder({ progress }: { progress: Dashboard['rankProgress'] }) {
  const { t } = useTranslation('team')
  const reduced = useReducedMotion() ?? false
  const currentOrder = rankById(progress.current).order
  const climb = Math.min(1, progress.matchedPV / Math.max(1, progress.targetPV))
  const reached = currentOrder + 1

  return (
    <Card pad="lg">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold tracking-tight">{t('rank.ladder.title')}</h2>
        <span className="text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">{t('rank.ladder.reached', { count: reached, total: RANKS.length })}</span>
      </div>

      <ol className="mt-5">
        {RANKS.map((rank, i) => {
          const state = stateOf(rank, currentOrder)
          const isLastRow = i === RANKS.length - 1
          const fill = state === 'achieved' ? 1 : state === 'current' ? climb : 0
          const toGo = Math.max(0, rank.matchedPV - progress.matchedPV)
          return (
            <li key={rank.id} className="relative flex gap-3.5 pb-6 last:pb-0" aria-current={state === 'current' ? 'step' : undefined}>
              {!isLastRow && (
                <span aria-hidden className="absolute top-9 bottom-0 left-[17.5px] w-[2px] overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800/80">
                  <motion.span
                    className={cn('absolute inset-0 origin-top', state === 'achieved' ? 'bg-emerald-500' : 'bg-amber-500 dark:bg-amber-400')}
                    initial={{ scaleY: reduced ? fill : 0 }}
                    animate={{ scaleY: fill }}
                    transition={{ duration: reduced ? 0 : 0.6, ease: EASE_OUT, delay: 0.2 + i * 0.08 }}
                  />
                </span>
              )}
              <Node rank={rank} state={state} />
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <p className={cn('text-[15px] font-semibold tracking-tight', state === 'locked' ? 'text-zinc-500 dark:text-zinc-400' : 'text-zinc-900 dark:text-zinc-50')}>
                    {t(`common:rank.${rank.id}`)}
                  </p>
                  {state === 'achieved' && <Badge tone="positive" size="sm">{t('rank.ladder.achieved')}</Badge>}
                  {state === 'current' && <Badge tone="warning" size="sm" dot>{t('rank.ladder.current')}</Badge>}
                  {state === 'next' && <span className="text-xs font-medium text-zinc-600 tabular-nums dark:text-zinc-300">{t('rank.ladder.toGo', { pv: formatNumber(toGo) })}</span>}
                </div>
                <p className="mt-0.5 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
                  {rank.matchedPV > 0 ? t('rank.ladder.requires', { pv: formatNumber(rank.matchedPV) }) : t('rank.ladder.start')}
                </p>
                {rank.reward.amount > 0 && (
                  <p
                    className={cn(
                      'mt-2 inline-flex max-w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-[13px]',
                      state === 'locked' ? 'bg-zinc-50 text-zinc-500 dark:bg-zinc-900/60 dark:text-zinc-500' : 'bg-zinc-100/80 text-zinc-800 dark:bg-zinc-900 dark:text-zinc-200',
                    )}
                  >
                    <RewardIcon kind={rank.reward.kind} className="size-4 shrink-0" />
                    <span className="truncate font-medium">{t(`rank.reward.${rank.reward.kind}`, { amount: formatINR(rank.reward.amount) })}</span>
                    {rank.reward.kind !== 'cash' && (
                      <span className="shrink-0 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">{t('rank.ladder.worth', { amount: formatINR(rank.reward.amount) })}</span>
                    )}
                  </p>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
