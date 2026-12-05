import { useState } from 'react'
import { useSearchParams } from 'react-router'

/** Date-range filter shared by the ledger-style reports. Kept in the URL so Back restores it. */
export type RangeKey = '7d' | '30d' | 'all'

export const RANGES: readonly RangeKey[] = ['7d', '30d', 'all']
const RANGE_DAYS: Record<Exclude<RangeKey, 'all'>, number> = { '7d': 7, '30d': 30 }
const DAY = 86_400_000

function isRange(value: string | null): value is RangeKey {
  return value !== null && (RANGES as readonly string[]).includes(value)
}

/** True when a business day (local midnight ISO) falls within the last N days, today included. */
export function inRange(iso: string, range: RangeKey, now: Date = new Date()): boolean {
  if (range === 'all') return true
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return new Date(iso).getTime() > today - RANGE_DAYS[range] * DAY
}

export function useRange(fallback: RangeKey = '30d'): [RangeKey, (next: RangeKey) => void] {
  const [params, setParams] = useSearchParams()
  const raw = params.get('range')
  const range = isRange(raw) ? raw : fallback
  const setRange = (next: RangeKey) =>
    setParams(
      (prev) => {
        const out = new URLSearchParams(prev)
        out.set('range', next)
        return out
      },
      { replace: true, preventScrollReset: true },
    )
  return [range, setRange]
}

export const PAGE_SIZE = 20

/** Long lists render a page at a time; resets whenever the filter key changes. */
export function usePaged<T>(items: readonly T[], resetKey: string, size: number = PAGE_SIZE) {
  const [state, setState] = useState({ key: resetKey, count: size })
  const count = state.key === resetKey ? state.count : size
  return {
    visible: items.slice(0, count),
    remaining: Math.max(0, items.length - count),
    more: () => setState({ key: resetKey, count: count + size }),
  }
}
