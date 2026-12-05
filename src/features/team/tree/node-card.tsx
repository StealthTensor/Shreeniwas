import { ArrowDownLeft, ArrowDownRight, ChevronsDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RankBadge, RankIcon } from '@/components/domain/rank-badge'
import { Avatar } from '@/components/ui/avatar'
import { useMemberPhoto } from '@/hooks/use-member-photo'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { TeamNode } from '@/types/domain'
import { legCounts } from './tree-layout'

const surface = 'border border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950'

/** ↙ 18  ↘ 26 — direction glyphs instead of words, so it reads the same in every script. */
function Counts({ node, depth, compact }: { node: TeamNode; depth: number; compact?: boolean }) {
  const { t } = useTranslation('team')
  const legs = legCounts(node, depth)
  const icon = compact ? 'size-3' : 'size-3.5'
  if (!legs) {
    return (
      <span className="inline-flex items-center gap-0.5 tabular-nums" title={t('tree.below', { count: node.downlineCount })}>
        <ChevronsDown className={icon} strokeWidth={2} aria-hidden />
        <span aria-hidden>{formatNumber(node.downlineCount)}</span>
        <span className="sr-only">{t('tree.below', { count: node.downlineCount })}</span>
      </span>
    )
  }
  return (
    <span className={cn('inline-flex items-center tabular-nums', compact ? 'gap-1.5' : 'gap-2.5')}>
      <span className="sr-only">{t('tree.legCounts', { left: legs.left, right: legs.right })}</span>
      <span aria-hidden className="inline-flex items-center gap-0.5">
        <ArrowDownLeft className={icon} strokeWidth={2} />
        {formatNumber(legs.left)}
      </span>
      <span aria-hidden className="inline-flex items-center gap-0.5">
        <ArrowDownRight className={icon} strokeWidth={2} />
        {formatNumber(legs.right)}
      </span>
    </span>
  )
}

function firstName(name: string): string {
  return name.split(/\s+/)[0] ?? name
}

interface CardProps {
  node: TeamNode
  depth: number
  isSelf: boolean
}

/** Row 0 — the focused member, full detail. */
export function FocusCard({ node, depth, isSelf }: CardProps) {
  const { t } = useTranslation('team')
  const photo = useMemberPhoto()
  return (
    <div className={cn(surface, 'flex h-full flex-col justify-between rounded-3xl p-3.5 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_10px_28px_-14px_rgb(0_0_0/0.18)] dark:shadow-none')}>
      <div className="flex items-center gap-3">
        <Avatar name={node.name} hue={node.avatarHue} status={node.status} size="md" src={isSelf ? photo : null} />
        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-[15px] leading-tight font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {isSelf ? t('tree.you') : node.name}
          </p>
          <p className="mt-0.5 truncate font-mono text-[12px] text-zinc-500 dark:text-zinc-400">{node.memberId}</p>
        </div>
        <RankBadge rank={node.rank} className="h-5 shrink-0 px-1.5 text-[11px]" />
      </div>
      <div className="flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[13px] text-zinc-600 dark:border-zinc-900 dark:text-zinc-400">
        <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">{t('common:units.pv', { value: formatNumber(node.pv) })}</span>
        <Counts node={node} depth={depth} />
      </div>
    </div>
  )
}

/** Row 1 — two children, name + ID + rank + PV + leg counts. */
export function ChildCard({ node, depth }: CardProps) {
  const { t } = useTranslation('team')
  const muted = node.status === 'inactive'
  return (
    <div className={cn(surface, 'flex h-full flex-col rounded-[20px] p-2.5 text-left')}>
      <div className="flex items-center gap-2">
        <Avatar name={node.name} hue={node.avatarHue} status={node.status} size="sm" />
        <div className="min-w-0 flex-1">
          <p className={cn('truncate text-[13px] leading-tight font-semibold tracking-tight', muted ? 'text-zinc-500' : 'text-zinc-900 dark:text-zinc-50')}>
            {node.name}
          </p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{node.memberId}</p>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-1 text-[11px]">
        <span className="inline-flex min-w-0 items-center gap-1 text-zinc-500 dark:text-zinc-400">
          <RankIcon rank={node.rank} className="size-3.5 shrink-0" />
          <span className="truncate">{t(`common:rank.${node.rank}`)}</span>
        </span>
        <span className="shrink-0 font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">{t('common:units.pv', { value: formatNumber(node.pv) })}</span>
      </div>
      <div className="mt-2 flex items-center justify-center border-t border-zinc-100 pt-1.5 text-[11px] text-zinc-500 dark:border-zinc-900 dark:text-zinc-400">
        <Counts node={node} depth={depth} compact />
      </div>
    </div>
  )
}

/** Row 2 — four grandchildren, stacked and centred to fit a quarter lane. */
export function GrandchildCard({ node, depth }: CardProps) {
  const { t } = useTranslation('team')
  const muted = node.status === 'inactive'
  return (
    <div className={cn(surface, 'flex h-full flex-col items-center rounded-[18px] px-1 pt-2.5 pb-2 text-center')}>
      <Avatar name={node.name} hue={node.avatarHue} status={node.status} size="sm" />
      <p className={cn('mt-1.5 w-full truncate px-0.5 text-[12px] leading-tight font-semibold', muted ? 'text-zinc-500' : 'text-zinc-900 dark:text-zinc-50')}>
        {firstName(node.name)}
      </p>
      <p className="mt-0.5 text-[11px] text-zinc-500 tabular-nums dark:text-zinc-400">{t('common:units.pv', { value: formatNumber(node.pv) })}</p>
      <p className="mt-auto text-[10.5px] text-zinc-400 dark:text-zinc-500">
        <Counts node={node} depth={depth} compact />
      </p>
    </div>
  )
}

/** Row 3 — a peek at the next generation: avatar + status only. Names live in the sheet. */
export function PeekNode({ node }: { node: TeamNode }) {
  return (
    <span className="flex size-full items-center justify-center">
      <Avatar name={node.name} hue={node.avatarHue} status={node.status} size="xs" ring className="drop-shadow-[0_1px_1px_rgb(0_0_0/0.06)]" />
    </span>
  )
}
