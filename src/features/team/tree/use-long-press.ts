import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { tick } from '@/lib/haptics'

const HOLD_MS = 450
const MOVE_TOLERANCE = 10
/** The click / contextmenu a browser fires right after a hold belongs to that hold. */
const AFTERMATH_MS = 900

/**
 * Tap vs hold on one element. Hold fires after 450ms (with a haptic) and the click
 * that follows is swallowed. Moving more than 10px (a scroll) cancels the hold.
 * Right-click and Android's native long-press `contextmenu` also count as a hold.
 */
export function useLongPress(onPress: () => void, onHold: () => void) {
  const timer = useRef<number | null>(null)
  const heldAt = useRef(0)
  const origin = useRef<{ x: number; y: number } | null>(null)

  const clear = () => {
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = null
  }
  useEffect(() => clear, [])

  const hold = () => {
    heldAt.current = Date.now()
    tick(14)
    onHold()
  }
  const justHeld = () => Date.now() - heldAt.current < AFTERMATH_MS

  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.button !== 0) return
      origin.current = { x: e.clientX, y: e.clientY }
      clear()
      timer.current = window.setTimeout(hold, HOLD_MS)
    },
    onPointerMove: (e: PointerEvent) => {
      const o = origin.current
      if (o && Math.hypot(e.clientX - o.x, e.clientY - o.y) > MOVE_TOLERANCE) clear()
    },
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    onContextMenu: (e: MouseEvent) => {
      e.preventDefault()
      clear()
      if (!justHeld()) hold()
    },
    onClick: (e: MouseEvent) => {
      if (justHeld()) {
        e.preventDefault()
        return
      }
      tick()
      onPress()
    },
  }
}
