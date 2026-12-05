import type { Tone } from '@/components/ui/badge'
import { ApiError } from '@/services/api'
import { useCart } from '@/state/cart'
import type { CartLine, Order, OrderStatus, Product, ProductCategory } from '@/types/domain'

/** Mirrors the cap in state/cart.ts; the API clamps orders to the same value. */
export const MAX_QTY = 20
/** At or below this many units, members see an "only N left" nudge. */
export const LOW_STOCK = 10
/** Demo delivery promise, used for the "arriving by" estimate. */
export const DELIVERY_DAYS = 5

const DAY = 86_400_000

export const CATEGORIES = ['petrol', 'diesel', 'combo'] as const satisfies readonly ProductCategory[]
export type CategoryFilter = 'all' | ProductCategory

// ───────────── products ─────────────

export function discountPct(p: Pick<Product, 'price' | 'mrp'>): number {
  return p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0
}

export function maxQty(p: Pick<Product, 'stock'>): number {
  return Math.max(0, Math.min(MAX_QTY, p.stock))
}

export type StockLevel = 'in' | 'low' | 'out'

export function stockLevel(p: Pick<Product, 'stock'>): StockLevel {
  if (p.stock <= 0) return 'out'
  return p.stock <= LOW_STOCK ? 'low' : 'in'
}

/** "100 ml" → 100, "1 L" → 1000. Drives how tall the generated bottle stands. */
export function volumeMl(size: string): number {
  const match = size.trim().match(/^([\d.]+)\s*(ml|l)$/i)
  if (!match) return 250
  const value = Number(match[1])
  return match[2]?.toLowerCase() === 'l' ? value * 1000 : value
}

// ───────────── cart ─────────────

export interface PricedLine {
  product: Product
  qty: number
  total: number
  mrpTotal: number
  bv: number
}

export interface CartTotals {
  lines: PricedLine[]
  count: number
  subtotal: number
  mrpTotal: number
  savings: number
  bv: number
}

/** Joins cart lines to the catalogue. Lines for products that no longer exist are dropped. */
export function priceCart(lines: readonly CartLine[], products: readonly Product[]): CartTotals {
  const byId = new Map(products.map((p) => [p.id, p]))
  const priced = lines.flatMap((l): PricedLine[] => {
    const product = byId.get(l.productId)
    if (!product || l.qty <= 0) return []
    return [{ product, qty: l.qty, total: product.price * l.qty, mrpTotal: product.mrp * l.qty, bv: product.bv * l.qty }]
  })
  const sum = (pick: (l: PricedLine) => number) => priced.reduce((s, l) => s + pick(l), 0)
  const subtotal = sum((l) => l.total)
  const mrpTotal = sum((l) => l.mrpTotal)
  return { lines: priced, count: sum((l) => l.qty), subtotal, mrpTotal, savings: mrpTotal - subtotal, bv: sum((l) => l.bv) }
}

/**
 * Puts a removed line back where it was (undo). Uses the store's public setState because the
 * store has no positional insert yet; skips if the member re-added the product meanwhile.
 */
export function restoreCartLine(line: CartLine, index: number): void {
  const current = useCart.getState().lines
  if (current.some((l) => l.productId === line.productId)) return
  const at = Math.max(0, Math.min(index, current.length))
  useCart.setState({ lines: [...current.slice(0, at), line, ...current.slice(at)] })
}

/** Known API error codes have copy in `common:validation.*`; anything else is generic. */
export function orderErrorKey(error: unknown): string {
  const code = error instanceof ApiError ? error.code : ''
  return code === 'insufficient_balance' || code === 'empty_cart' ? `common:validation.${code}` : 'common:errors.genericBody'
}

// ───────────── orders ─────────────

export type OrderFilter = 'all' | 'active' | 'delivered'

const ACTIVE: ReadonlySet<OrderStatus> = new Set<OrderStatus>(['placed', 'packed', 'shipped', 'return_requested'])

export function isActive(o: Pick<Order, 'status'>): boolean {
  return ACTIVE.has(o.status)
}

export function matchesFilter(o: Order, filter: OrderFilter): boolean {
  if (filter === 'all') return true
  return filter === 'active' ? isActive(o) : !isActive(o)
}

export const STATUS_TONE: Record<OrderStatus, Tone> = {
  placed: 'neutral',
  packed: 'neutral',
  shipped: 'info',
  delivered: 'positive',
  return_requested: 'warning',
  returned: 'neutral',
}

export function estimatedDelivery(o: Pick<Order, 'createdAt'>): string {
  return new Date(new Date(o.createdAt).getTime() + DELIVERY_DAYS * DAY).toISOString()
}

export type StepKey = 'placed' | 'packed' | 'shipped' | 'delivered' | 'return_requested' | 'returned'
export type StepState = 'done' | 'current' | 'upcoming'

export interface TimelineStep {
  key: StepKey
  state: StepState
  at?: string
  estimated?: boolean
}

const FORWARD: readonly StepKey[] = ['placed', 'packed', 'shipped', 'delivered']
const RETURN: readonly StepKey[] = [...FORWARD, 'return_requested', 'returned']
/** Hours after placing when each hand-off is shown (the mock API only stores placed + delivered). */
const STEP_OFFSET_H: Partial<Record<StepKey, number>> = { packed: 20, shipped: 44 }

/** Placed → packed → shipped → delivered, extended with the return leg when one exists. */
export function orderTimeline(o: Order, now: Date = new Date()): TimelineStep[] {
  const steps = o.status === 'return_requested' || o.status === 'returned' ? RETURN : FORWARD
  const current = steps.indexOf(o.status)
  const placedAt = new Date(o.createdAt).getTime()
  return steps.map((key, i) => {
    const state: StepState = i < current || (i === current && (key === 'delivered' || key === 'returned')) ? 'done' : i === current ? 'current' : 'upcoming'
    if (key === 'placed') return { key, state, at: o.createdAt }
    if (key === 'delivered') {
      if (o.deliveredAt) return { key, state, at: o.deliveredAt }
      return state === 'upcoming' ? { key, state, at: estimatedDelivery(o), estimated: true } : { key, state }
    }
    const offset = STEP_OFFSET_H[key]
    if (offset === undefined || state === 'upcoming') return { key, state }
    return { key, state, at: new Date(Math.min(placedAt + offset * 3_600_000, now.getTime())).toISOString() }
  })
}
