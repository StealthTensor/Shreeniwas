import type { Transition } from 'motion/react'

/** Kokonut-derived motion vocabulary. Springs for value changes, quint ease for everything else. */
export const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1]

export const spring: Transition = { type: 'spring', stiffness: 380, damping: 34 }
export const springSnappy: Transition = { type: 'spring', stiffness: 520, damping: 30, mass: 0.8 }
export const springSoft: Transition = { type: 'spring', stiffness: 260, damping: 30 }

export const fade: Transition = { duration: 0.18, ease: EASE_OUT }

/** Page-section entrance. Subtle: 8px rise, 40ms stagger. */
export function enter(index = 0) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.42, ease: EASE_OUT, delay: Math.min(index, 8) * 0.04 },
  } as const
}

/** Refused input / validation shake. */
export const SHAKE = { x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.36 } }
