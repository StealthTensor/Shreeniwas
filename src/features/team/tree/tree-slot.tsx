import { ChevronsDown, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { spring } from '@/lib/motion'
import type { Slot } from './tree-layout'
import { ChildCard, FocusCard, GrandchildCard, PeekNode } from './node-card'
import { useLongPress } from './use-long-press'
import { useSession } from '@/state/session'

export interface Box {
  left: number
  top: number
  width: number
  height: number
}

interface SlotProps {
  slot: Slot
  box: Box
  selfId: string
  onFocus: (memberId: string) => void
  onDetails: (memberId: string) => void
}

const motionProps = (row: number) =>
  ({
    layout: true,
    initial: { opacity: 0, scale: 0.92 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.16 } },
    transition: { ...spring, opacity: { duration: 0.22, delay: 0.04 * row } },
  }) as const

function NodeSlot({ slot, box, selfId, onFocus, onDetails }: SlotProps & { slot: Extract<Slot, { kind: 'node' }> }) {
  const { t } = useTranslation('team')
  const { node, row, depth } = slot
  const isFocus = row === 0
  const press = useLongPress(
    () => (isFocus ? onDetails(node.memberId) : onFocus(node.memberId)),
    () => onDetails(node.memberId),
  )
  const status = t(`common:status.${node.status}`)
  const label = isFocus ? t('tree.focusLabel', { name: node.name, status }) : t('tree.nodeLabel', { name: node.name, status })

  return (
    <motion.button
      type="button"
      {...motionProps(row)}
      {...press}
      aria-label={label}
      aria-haspopup={isFocus ? 'dialog' : undefined}
      style={box}
      className={cn(
        'absolute touch-manipulation select-none [-webkit-touch-callout:none]',
        'rounded-3xl outline-offset-2 transition-[filter] duration-150 active:brightness-[0.97] dark:active:brightness-110',
      )}
    >
      <motion.div key={row} className="size-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2, delay: 0.08 }}>
        {row === 0 && <FocusCard node={node} depth={depth} isSelf={node.memberId === selfId} />}
        {row === 1 && <ChildCard node={node} depth={depth} isSelf={false} />}
        {row === 2 && <GrandchildCard node={node} depth={depth} isSelf={false} />}
        {row >= 3 && <PeekNode node={node} />}
      </motion.div>
    </motion.button>
  )
}

function OpenSlot({ slot, box }: { slot: Extract<Slot, { kind: 'open' }>; box: Box }) {
  const { t, i18n } = useTranslation('team')
  const selfId = useSession((s) => s.memberId)
  // Register only offers Extreme Left / Extreme Right, so the spot presets the leg it belongs to.
  const leg = slot.parent.memberId === selfId ? slot.side : slot.parent.side
  const side = t(`common:side.${slot.side}`)
  const compact = slot.row >= 3
  return (
    <motion.div {...motionProps(slot.row)} style={box} className="absolute">
      <Link
        to={`/app/team/join?position=${leg}`}
        onClick={() => tick()}
        aria-label={t('tree.openLabel', { side: side.toLocaleLowerCase(i18n.language), name: slot.parent.name })}
        className={cn(
          'group flex size-full flex-col items-center justify-center gap-1.5 border border-dashed border-zinc-300 text-zinc-500 transition-[background-color,border-color,transform] duration-150 ease-out-quint hover:border-zinc-400 hover:bg-white active:scale-[0.97] active:duration-0 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:bg-zinc-950',
          compact ? 'rounded-full' : 'rounded-[20px]',
        )}
      >
        <span className={cn('inline-flex items-center justify-center rounded-full bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300', compact ? 'size-7' : 'size-8')}>
          <Plus className="size-4" strokeWidth={2} />
        </span>
        {!compact && (
          <span className="px-1 text-center text-[11px] leading-tight font-medium">
            {t('tree.openSpot')}
            <span className="block font-normal text-zinc-400 dark:text-zinc-500">{side}</span>
          </span>
        )}
      </Link>
    </motion.div>
  )
}

function MoreSlot({ slot, box, onDetails }: { slot: Extract<Slot, { kind: 'more' }>; box: Box; onDetails: (memberId: string) => void }) {
  const { t } = useTranslation('team')
  const wide = box.width >= 96
  return (
    <motion.button
      type="button"
      {...motionProps(slot.row)}
      onClick={() => {
        tick()
        onDetails(slot.parent.memberId)
      }}
      style={box}
      aria-label={t('tree.moreLabel', { count: slot.count, name: slot.parent.name })}
      className="absolute flex items-center justify-center gap-1 rounded-full border border-dashed border-zinc-300 bg-zinc-50/80 px-2 text-[12px] font-medium text-zinc-600 tabular-nums transition-colors hover:bg-white dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:bg-zinc-950"
    >
      <ChevronsDown className="size-3.5 shrink-0" strokeWidth={2} />
      <span className="truncate">{wide ? t('tree.more', { count: slot.count, value: formatNumber(slot.count) }) : formatNumber(slot.count)}</span>
    </motion.button>
  )
}

export function TreeSlot(props: SlotProps) {
  const { slot, box } = props
  if (slot.kind === 'node') return <NodeSlot {...props} slot={slot} />
  if (slot.kind === 'open') return <OpenSlot slot={slot} box={box} />
  return <MoreSlot slot={slot} box={box} onDetails={props.onDetails} />
}
