import { ChevronRight, Gift } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RankIcon } from '@/components/domain/rank-badge'
import { CardLink } from '@/components/ui/card'
import { Ring } from '@/components/ui/progress'
import { rankById } from '@/data/catalog'
import { formatINR, formatNumber } from '@/lib/format'
import type { Dashboard } from '@/types/domain'

export function RankCard({ progress }: { progress: Dashboard['rankProgress'] }) {
  const { t } = useTranslation('home')
  const next = rankById(progress.next)
  const toGo = Math.max(0, progress.targetPV - progress.matchedPV)
  const rewardLabel = t(`rank.rewardKind.${next.reward.kind}`, { amount: formatINR(next.reward.amount) })

  return (
    <CardLink to="/app/rank" className="flex items-center gap-4">
      <Ring
        value={progress.matchedPV}
        max={progress.targetPV}
        size={68}
        stroke={6}
        label={t('rank.progress', { now: formatNumber(progress.matchedPV), target: formatNumber(progress.targetPV) })}
        barClassName="stroke-amber-500 dark:stroke-amber-400"
      >
        <RankIcon rank={progress.next} className="size-6 text-amber-600 dark:text-amber-400" />
      </Ring>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('rank.title')}</p>
        <p className="mt-0.5 text-[17px] leading-tight font-semibold tracking-tight">{t(`common:rank.${progress.next}`)}</p>
        <p className="mt-1 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">{t('rank.toGo', { pv: formatNumber(toGo) })}</p>
        <p className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-400/10 dark:text-amber-300">
          <Gift className="size-3.5 shrink-0" strokeWidth={2} />
          <span className="truncate">{rewardLabel}</span>
        </p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-zinc-300 dark:text-zinc-600" strokeWidth={2} />
    </CardLink>
  )
}
