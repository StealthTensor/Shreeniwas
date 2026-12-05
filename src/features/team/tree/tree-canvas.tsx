import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useMeasure } from '@/hooks/use-measure'
import { cn } from '@/lib/cn'
import type { TeamNode } from '@/types/domain'
import { buildSlots, CANVAS_HEIGHT, elbow, ROW_SPECS, slotBox, type Slot } from './tree-layout'
import { TreeSlot, type Box } from './tree-slot'

interface TreeCanvasProps {
  focus: TeamNode
  focusDepth: number
  selfId: string
  onFocus: (memberId: string) => void
  onDetails: (memberId: string) => void
}

function boxOf(slot: Slot, width: number): Box {
  const b = slotBox(slot.row, width, slot.kind)
  return { left: Math.round(slot.cx * width - b.width / 2), top: b.top, width: Math.round(b.width), height: b.height }
}

/** Parent bottom → child top, from the same geometry the cards use. */
function connector(slot: Slot, width: number): string | null {
  if (slot.parentCx === undefined) return null
  const parent = ROW_SPECS[slot.row - 1]
  if (!parent) return null
  return elbow(slot.parentCx * width, parent.top + parent.height, slot.cx * width, ROW_SPECS[slot.row]!.top)
}

/**
 * Binary tree, four rows that shrink with depth so all fifteen spots fit a 390px
 * screen without panning. Cards morph between rows on re-root (Motion layout).
 */
export function TreeCanvas({ focus, focusDepth, selfId, onFocus, onDetails }: TreeCanvasProps) {
  const { t } = useTranslation('team')
  const [ref, { width }] = useMeasure<HTMLDivElement>()
  const slots = useMemo(() => buildSlots(focus, focusDepth), [focus, focusDepth])
  const legLabelY = ROW_SPECS[0]!.top + ROW_SPECS[0]!.height + (ROW_SPECS[1]!.top - ROW_SPECS[0]!.top - ROW_SPECS[0]!.height) / 2

  return (
    <div ref={ref} className="relative w-full" style={{ height: CANVAS_HEIGHT }}>
      {width > 0 && (
        <>
          <svg width={width} height={CANVAS_HEIGHT} className="pointer-events-none absolute inset-0" aria-hidden>
            <AnimatePresence initial={false}>
              <motion.g
                key={focus.memberId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: 0.3, delay: 0.18 } }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
              >
                {slots.map((s) => {
                  const d = connector(s, width)
                  if (!d) return null
                  const soft = s.kind !== 'node'
                  return (
                    <path
                      key={s.key}
                      d={d}
                      fill="none"
                      strokeWidth={1.25}
                      strokeLinecap="round"
                      strokeDasharray={soft ? '3 4' : undefined}
                      className={cn(soft ? 'stroke-zinc-300 dark:stroke-zinc-700' : 'stroke-zinc-300 dark:stroke-zinc-700/90')}
                    />
                  )
                })}
              </motion.g>
            </AnimatePresence>
          </svg>

          <AnimatePresence initial={false}>
            <motion.div key={`legs-${focus.memberId}`} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} exit={{ opacity: 0 }}>
              {slots
                .filter((s) => s.row === 1 && s.kind !== 'more')
                .map((s) => {
                  const side = s.kind === 'node' ? s.side : s.kind === 'open' ? s.side : undefined
                  if (!side) return null
                  const x = ((s.parentCx ?? 0.5) + s.cx) / 2
                  return (
                    <span
                      key={`leg-${side}`}
                      aria-hidden
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-zinc-200/80 bg-white px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400"
                      style={{ left: x * width, top: legLabelY }}
                    >
                      {t(`common:side.${side}`)}
                    </span>
                  )
                })}
            </motion.div>
          </AnimatePresence>

          <LayoutGroup id="team-tree">
            <AnimatePresence mode="popLayout">
              {slots.map((s) => (
                <TreeSlot key={s.key} slot={s} box={boxOf(s, width)} selfId={selfId} onFocus={onFocus} onDetails={onDetails} />
              ))}
            </AnimatePresence>
          </LayoutGroup>
        </>
      )}
    </div>
  )
}
