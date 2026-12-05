import type { Tone } from '@/components/ui/badge'
import type { LegStats, MemberStatus, Side } from '@/types/domain'

/** Legs within 5% of each other count as balanced (same rule as the Home team card). */
export const BALANCE_TOLERANCE = 0.05

export interface LegBalance {
  matched: number
  gap: number
  weak: Side
  strong: Side
  balanced: boolean
}

export function legBalance(left: Pick<LegStats, 'pv'>, right: Pick<LegStats, 'pv'>): LegBalance {
  const gap = Math.abs(left.pv - right.pv)
  const weak: Side = left.pv <= right.pv ? 'left' : 'right'
  return {
    matched: Math.min(left.pv, right.pv),
    gap,
    weak,
    strong: weak === 'left' ? 'right' : 'left',
    balanced: gap <= Math.max(left.pv, right.pv) * BALANCE_TOLERANCE,
  }
}

export const STATUS_DOT = {
  active: 'bg-emerald-500',
  pending: 'bg-amber-500',
  inactive: 'bg-zinc-300 dark:bg-zinc-600',
} as const

export const STATUS_TONE: Record<MemberStatus, Tone> = { active: 'positive', pending: 'warning', inactive: 'neutral' }
