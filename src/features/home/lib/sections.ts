import type { DownlineMember, Order, OrderStatus, Side } from '@/types/domain'

/** The portal Dashboard's period tabs, in its order. */
export const PERIODS = ['today', 'week', 'month', 'year', 'all'] as const
export type Period = (typeof PERIODS)[number]

const DAY = 86_400_000
/** Rolling windows, counted in whole days back from today's midnight. */
const WINDOW_DAYS: Record<Exclude<Period, 'all'>, number> = { today: 1, week: 7, month: 30, year: 365 }

/** Earliest instant (ms) inside the period; `all` has no lower bound. */
export function periodStart(period: Period, now: Date = new Date()): number {
  if (period === 'all') return Number.NEGATIVE_INFINITY
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return midnight - (WINDOW_DAYS[period] - 1) * DAY
}

const inPeriod = (iso: string, start: number) => new Date(iso).getTime() >= start

export interface ConfirmCounts {
  confirmed: number
  unconfirmed: number
}
export type MemberCounts = Record<Side | 'total', ConfirmCounts>

/** Portal › Dashboard › Member Section › My Downline: joins in the period, Confirmed (paid) vs UnConfirmed, by leg. */
export function memberCounts(downline: readonly DownlineMember[], period: Period, now?: Date): MemberCounts {
  const start = periodStart(period, now)
  const joined = downline.filter((m) => inPeriod(m.joinedAt, start))
  const count = (list: readonly DownlineMember[]): ConfirmCounts => {
    const confirmed = list.filter((m) => m.confirmedAt !== undefined).length
    return { confirmed, unconfirmed: list.length - confirmed }
  }
  return {
    left: count(joined.filter((m) => m.side === 'left')),
    right: count(joined.filter((m) => m.side === 'right')),
    total: count(joined),
  }
}

export const ORDER_BUCKETS = ['pending', 'processing', 'completed', 'returns'] as const
export type OrderBucket = (typeof ORDER_BUCKETS)[number]

/** The portal's four order states, from the app's finer order statuses. */
const BUCKET_OF: Record<OrderStatus, OrderBucket> = {
  placed: 'pending',
  packed: 'processing',
  shipped: 'processing',
  delivered: 'completed',
  return_requested: 'returns',
  returned: 'returns',
}

/** Portal › Dashboard › Order Section: the member's orders placed in the period, counted by state. */
export function orderCounts(orders: readonly Order[], period: Period, now?: Date): Record<OrderBucket, number> {
  const start = periodStart(period, now)
  const counts: Record<OrderBucket, number> = { pending: 0, processing: 0, completed: 0, returns: 0 }
  return orders
    .filter((o) => inPeriod(o.createdAt, start))
    .reduce((acc, o) => ({ ...acc, [BUCKET_OF[o.status]]: acc[BUCKET_OF[o.status]] + 1 }), counts)
}

/** Whole-number axis ticks from 0 that cover `max` in at most 4 steps of 1, 2 or 5 × 10ⁿ. */
export function niceTicks(max: number): number[] {
  if (max <= 0) return [0]
  const raw = Math.max(1, max / 4)
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow
  const top = Math.max(step, Math.ceil(max / step) * step)
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
}
