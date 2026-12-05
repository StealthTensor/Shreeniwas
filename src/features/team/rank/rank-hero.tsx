import { ArrowRight, Gift } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RankBadge, RankIcon } from '@/components/domain/rank-badge'
import { Card } from '@/components/ui/card'
import { Ring } from '@/components/ui/progress'
import { nextRank, rankById } from '@/data/catalog'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'
import type { Dashboard } from '@/types/domain'

type Progress = Dashboard['rankProgress']

/** Current rank, a big ring to the next one, and the three numbers behind it. */
export function RankHero({ progress }: { progress: Progress }) {
  const { t } = useTranslation('team')
  const next = nextRank(progress.current)
  const target = next ? rankById(progress.next) : null
  const pct = target ? Math.min(100, Math.round((progress.matchedPV / Math.max(1, progress.targetPV)) * 100)) : 100
  const toGo = Math.max(0, progress.targetPV - progress.matchedPV)
  const lesser = progress.leftPV <= progress.rightPV ? 'left' : 'right'

  const cells = [
    { key: 'left', label: t('rank.hero.left'), value: progress.leftPV, lesser: lesser === 'left' },
    { key: 'right', label: t('rank.hero.right'), value: progress.rightPV, lesser: lesser === 'right' },
    { key: 'matched', label: t('rank.hero.matched'), value: progress.matchedPV, lesser: false },
  ] as const

  return (
    <Card pad="none" className="overflow-hidden">
      <div className="flex flex-col items-center px-5 pt-6 pb-5 text-center">
        <div className="flex items-center gap-2 text-[13px] text-zinc-500 dark:text-zinc-400">
          <RankBadge rank={progress.current} />
          {target && (
            <>
              <ArrowRight className="size-4 text-zinc-300 dark:text-zinc-600" strokeWidth={2} aria-hidden />
              <span className="sr-only">{t('rank.hero.next')}</span>
              <RankBadge rank={target.id} className="opacity-70" />
            </>
          )}
        </div>

        <Ring
          className="mt-5"
          value={target ? progress.matchedPV : 1}
          max={target ? progress.targetPV : 1}
          size={184}
          stroke={12}
          label={t('rank.hero.ringLabel', { pct })}
          barClassName="stroke-amber-500 dark:stroke-amber-400"
        >
          <div className="flex flex-col items-center">
            <RankIcon rank={target?.id ?? progress.current} className="size-6 text-amber-600 dark:text-amber-400" />
            <span className="mt-1.5 text-[40px] leading-none font-semibold tracking-[-0.03em] tabular-nums">
              {pct}
              <span className="text-xl font-medium text-zinc-400 dark:text-zinc-500">%</span>
            </span>
            <span className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {target ? t('rank.hero.toRank', { rank: t(`common:rank.${target.id}`) }) : t('rank.hero.top')}
            </span>
          </div>
        </Ring>

        <p className="mt-5 text-[17px] font-semibold tracking-tight tabular-nums">
          {target ? t('rank.hero.toGo', { pv: formatNumber(toGo) }) : t('rank.hero.topBody')}
        </p>
        {target && (
          <p className="mt-1 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
            {t('rank.hero.of', { now: formatNumber(progress.matchedPV), target: formatNumber(progress.targetPV) })}
          </p>
        )}
        {target && target.reward.amount > 0 && (
          <p className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-400/10 dark:text-amber-300">
            <Gift className="size-3.5 shrink-0" strokeWidth={2} />
            <span className="truncate">
              {t('rank.hero.unlocks', { rank: t(`common:rank.${target.id}`), reward: t(`rank.reward.${target.reward.kind}`, { amount: formatINR(target.reward.amount) }) })}
            </span>
          </p>
        )}
      </div>

      <dl className="grid grid-cols-3 divide-x divide-zinc-100 border-t border-zinc-100 dark:divide-zinc-900 dark:border-zinc-900">
        {cells.map((c) => (
          <div key={c.key} className={cn('px-2 py-3.5 text-center', c.key === 'matched' && 'bg-zinc-50/80 dark:bg-zinc-900/40')}>
            <dt className="flex items-center justify-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
              {c.lesser && <span aria-hidden className="size-1.5 rounded-full bg-amber-500" />}
              {c.label}
            </dt>
            <dd className="mt-1 text-[17px] leading-none font-semibold tracking-tight tabular-nums">{formatNumber(c.value)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
