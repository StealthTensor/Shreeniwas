import { Hand, Network, UserPlus } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { cardSurface } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconLink } from '@/components/ui/icon-button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useTeamTree } from '@/services/queries'
import { STATUS_DOT } from './lib/legs'
import { Breadcrumbs } from './tree/breadcrumbs'
import { NodeSheet } from './tree/node-sheet'
import { TreeCanvas } from './tree/tree-canvas'
import { CANVAS_HEIGHT, indexTree } from './tree/tree-layout'

function Legend() {
  const { t } = useTranslation('team')
  const items = [
    { key: 'active', cls: STATUS_DOT.active },
    { key: 'pending', cls: STATUS_DOT.pending },
    { key: 'inactive', cls: STATUS_DOT.inactive },
  ] as const
  return (
    <div className="space-y-3 px-1">
      <ul aria-label={t('tree.legend')} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-600 dark:text-zinc-400">
        {items.map((i) => (
          <li key={i.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn('size-2 rounded-full', i.cls)} />
            {t(`common:status.${i.key}`)}
          </li>
        ))}
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-full border border-dashed border-zinc-400 dark:border-zinc-500" />
          {t('tree.openSpotLegend')}
        </li>
      </ul>
      <p className="indic-relax flex items-start gap-2 text-[13px] text-zinc-500 dark:text-zinc-400">
        <Hand className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
        {t('tree.hint')}
      </p>
    </div>
  )
}

function TreeSkeleton() {
  return (
    <div className={cn(cardSurface, 'relative overflow-hidden')} style={{ height: CANVAS_HEIGHT }}>
      <Skeleton className="absolute top-[18px] left-1/2 h-[100px] w-[240px] -translate-x-1/2 rounded-3xl" />
      <Skeleton className="absolute top-[168px] left-[4%] h-[116px] w-[42%] rounded-[20px]" />
      <Skeleton className="absolute top-[168px] right-[4%] h-[116px] w-[42%] rounded-[20px]" />
      {['left-[2%]', 'left-[27%]', 'left-[52%]', 'left-[77%]'].map((pos) => (
        <Skeleton key={pos} className={cn('absolute top-[330px] h-[112px] w-[21%] rounded-[18px]', pos)} />
      ))}
    </div>
  )
}

export function TreePage() {
  const { t } = useTranslation('team')
  const { data, isPending, isError, refetch } = useTeamTree()
  const [params, setParams] = useSearchParams()
  const [sheetFor, setSheetFor] = useState<string | null>(null)

  const index = useMemo(() => (data ? indexTree(data) : null), [data])
  const requested = params.get('focus')?.toUpperCase() ?? null
  const focus = (requested && index?.get(requested)) || (data ? index?.get(data.memberId) : undefined)
  const trail = focus && index ? focus.path.map((id) => index.get(id)).filter((x) => x !== undefined) : []
  const selfId = data?.memberId ?? ''
  const sheetItem = sheetFor ? (index?.get(sheetFor) ?? null) : null

  const refocus = (memberId: string) =>
    setParams(memberId === selfId ? {} : { focus: memberId }, { replace: true, preventScrollReset: true })

  return (
    <Page>
      <PageHeader
        title={t('tree.title')}
        backTo="/app/team"
        trailing={<IconLink to="/app/team/join" label={t('join.title')} icon={<UserPlus className="size-5" strokeWidth={1.75} />} />}
      />
      <div className="space-y-4 px-4">
        {isPending && (
          <>
            <Skeleton className="h-11 w-48" />
            <TreeSkeleton />
          </>
        )}

        {isError && !data && (
          <div className={cardSurface}>
            <EmptyState
              icon={<Network />}
              title={t('common:errors.loadFailed')}
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch()}>
                  {t('common:actions.retry')}
                </Button>
              }
            />
          </div>
        )}

        {focus && (
          <>
            <motion.div {...enter(0)} className="space-y-1">
              <Breadcrumbs trail={trail} onSelect={refocus} />
              <p className="indic-relax px-1 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400" aria-live="polite">
                {focus.node.memberId === selfId
                  ? t('tree.viewingSelf', { count: focus.node.downlineCount, value: formatNumber(focus.node.downlineCount) })
                  : t('tree.viewing', { name: focus.node.name, count: focus.node.downlineCount, value: formatNumber(focus.node.downlineCount) })}
              </p>
            </motion.div>

            <motion.section {...enter(1)} aria-label={t('tree.canvasLabel')} className={cn(cardSurface, 'relative overflow-hidden')}>
              <div aria-hidden className="dot-grid pointer-events-none absolute inset-0 opacity-70" />
              <TreeCanvas focus={focus.node} focusDepth={focus.depth} selfId={selfId} onFocus={refocus} onDetails={setSheetFor} />
            </motion.section>

            <motion.div {...enter(2)}>
              <Legend />
            </motion.div>
          </>
        )}
      </div>

      <NodeSheet
        item={sheetItem}
        isSelf={sheetItem?.node.memberId === selfId}
        isFocus={sheetItem?.node.memberId === focus?.node.memberId}
        onClose={() => setSheetFor(null)}
        onFocus={refocus}
      />
    </Page>
  )
}
