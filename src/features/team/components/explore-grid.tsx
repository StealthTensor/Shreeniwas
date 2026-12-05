import { ChevronRight, Layers } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { RankIcon } from '@/components/domain/rank-badge'
import { CardLink } from '@/components/ui/card'
import { IconTile } from '@/components/ui/icon-tile'
import { Ring } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/format'
import { useDashboard } from '@/services/queries'
import type { TeamSummary } from '@/types/domain'

/** Tiny binary-tree glyph — reads as "tree view" before the label does. */
function TreeGlyph() {
  const nodes = [
    [28, 8],
    [14, 26],
    [42, 26],
    [7, 44],
    [21, 44],
    [35, 44],
  ] as const
  return (
    <svg viewBox="0 0 56 52" className="h-[52px] w-14" aria-hidden>
      <path
        d="M28 8V17H14V26M28 17H42V26M14 26V35H7V44M14 35H21V44M42 35H35V44"
        fill="none"
        strokeWidth={1.25}
        className="stroke-zinc-300 dark:stroke-zinc-700"
      />
      <path d="M42 35H49V44" fill="none" strokeWidth={1.25} strokeDasharray="2 2.5" className="stroke-zinc-300 dark:stroke-zinc-700" />
      {nodes.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 0 ? 5 : 4} className={i === 0 ? 'fill-zinc-900 dark:fill-zinc-100' : 'fill-zinc-400 dark:fill-zinc-500'} />
      ))}
      <circle cx={49} cy={44} r={3.5} strokeWidth={1.25} strokeDasharray="2 2" className="fill-none stroke-zinc-400 dark:stroke-zinc-500" />
    </svg>
  )
}

function Tile({ to, art, title, sub }: { to: string; art: ReactNode; title: string; sub: ReactNode }) {
  return (
    <CardLink to={to} className="group flex min-h-[148px] flex-col justify-between">
      <div className="flex items-start justify-between">
        {art}
        <ChevronRight className="size-4 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 dark:text-zinc-600" strokeWidth={2} />
      </div>
      <div className="mt-3">
        <p className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</p>
        <div className="indic-relax mt-0.5 line-clamp-2 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">{sub}</div>
      </div>
    </CardLink>
  )
}

function RankTile() {
  const { t } = useTranslation('team')
  const { data } = useDashboard()
  const p = data?.rankProgress
  const pct = p && p.targetPV > 0 ? Math.min(100, Math.round((p.matchedPV / p.targetPV) * 100)) : 0
  return (
    <Tile
      to="/app/rank"
      title={t('explore.rank')}
      art={
        p ? (
          <Ring
            value={p.matchedPV}
            max={p.targetPV}
            size={52}
            stroke={5}
            label={t('explore.rankLabel', { pct, rank: t(`common:rank.${p.next}`) })}
            barClassName="stroke-amber-500 dark:stroke-amber-400"
          >
            <RankIcon rank={p.next} className="size-5 text-amber-600 dark:text-amber-400" />
          </Ring>
        ) : (
          <Skeleton className="size-[52px] rounded-full" />
        )
      }
      sub={p ? t('explore.rankSub', { pct, rank: t(`common:rank.${p.next}`) }) : <Skeleton className="mt-1 h-3 w-20" />}
    />
  )
}

export function ExploreGrid({ team }: { team?: TeamSummary }) {
  const { t } = useTranslation('team')
  return (
    <nav aria-label={t('explore.label')} className="grid grid-cols-2 gap-3">
      <CardLink to="/app/team/generation" className="group order-last col-span-2 flex items-center gap-3">
        <IconTile icon={<Layers />} />
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{t('generation.title')}</span>
          <span className="indic-relax mt-0.5 block truncate text-[13px] text-zinc-500 dark:text-zinc-400">{t('explore.generationSub')}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-zinc-300 transition-transform duration-150 group-hover:translate-x-0.5 dark:text-zinc-600" strokeWidth={2} />
      </CardLink>
      <Tile
        to="/app/team/tree"
        art={<TreeGlyph />}
        title={t('explore.tree')}
        sub={team ? t('explore.treeSub', { left: formatNumber(team.left.count), right: formatNumber(team.right.count) }) : <Skeleton className="mt-1 h-3 w-20" />}
      />
      <RankTile />
    </nav>
  )
}
