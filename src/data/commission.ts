import { mulberry32 } from '@/lib/random'
import type { IncomeType, TeamSummary, Transaction } from '@/types/domain'
import { CURRENT_OFFER, PAYOUT } from './catalog'

/**
 * Portal › My Commission, derived from the seed. Pure and deterministic: the same income
 * credits and team PV always give the same payouts. Nothing here mutates its input.
 *
 * Model: "business today, payout tomorrow". Every business day is one company payout
 * ("Payout No.N (Against Daily Commission)"). Each income credit belongs to exactly
 * one payout, so ledger totals reconcile with the Account Statement to the rupee.
 */

/**
 * ₹ paid per matched PV. UNVERIFIED placeholder: the company has not shared its rate.
 * Joining packages carry 0.5 / 1 / 2 PV, so a matched PV is real money (2 PV = ₹13,200 kit).
 * Matching income = matched PV × this rate; replace it once the real plan figure is known.
 */
export const MATCHING_RATE_PER_PV = 1000

/** Company payout No.1 was the business day after this date (numbers run one per day). */
const PAYOUT_EPOCH = new Date(2026, 4, 15)
const DAY = 86_400_000
/** PV moves in the smallest package step (0.5 PV kit). */
const PV_STEP = 0.5

export type CommissionKind = 'daily' | 'reward'

export interface LegPair {
  left: number
  right: number
}

/** One business day of binary PV: brought forward + new = total; matched = lesser leg; rest carries on. */
export interface PvFlow {
  bf: LegPair
  fresh: LegPair
  total: LegPair
  matched: number
  cf: LegPair
}

export interface IncomeLine {
  type: IncomeType
  gross: number
  tds: number
  admin: number
  net: number
}

export interface Payout {
  /** Route id: "206" for daily commission, "206-reward" for a rank reward paid in the same run. */
  id: string
  no: number
  kind: CommissionKind
  /** Business day (local midnight, ISO). Daily payouts start and end on the same day. */
  startDate: string
  endDate: string
  totalIncome: number
  tds: number
  admin: number
  totalDeduction: number
  /** Money brought / carried forward between payouts. Always ₹0 in the portal captures. */
  bfAmount: number
  cfAmount: number
  netAmount: number
  lines: IncomeLine[]
  /** Daily commission only. */
  pv: PvFlow | null
  /** Gross from matched PV (binary + matching credits). */
  matchingIncome: number
  rate: number
}

export interface PvDay {
  no: number
  date: string
  flow: PvFlow
  /** Matched PV × rate, gross. */
  income: number
}

export interface TdsRow {
  id: string
  payoutId: string
  no: number
  kind: CommissionKind
  from: string
  to: string
  type: IncomeType
  gross: number
  tds: number
  rate: number
}

export interface SchemeTier {
  key: (typeof CURRENT_OFFER.tiers)[number]['key']
  required: LegPair
  actual: LegPair
  /** 0–100, driven by the weaker leg: both legs must reach the target. */
  achievement: number
  achieved: boolean
  /** PV still needed per leg. */
  short: LegPair
}

export interface SchemeReport {
  id: string
  from: string
  to: string
  status: 'active' | 'upcoming' | 'closed'
  daysLeft: number
  actual: LegPair
  tiers: SchemeTier[]
}

export interface FundRow {
  id: string
  name: string
  from: string
  to: string
}

export interface CommissionReport {
  /** Newest first. */
  payouts: Payout[]
  /** Every business day with PV movement, newest first. */
  pvDays: PvDay[]
  rate: number
}

const PAIR_TYPES: readonly IncomeType[] = ['binary', 'matching']
const DAILY_TYPES: readonly IncomeType[] = ['binary', 'matching', 'level', 'repurchase']

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function daysBetween(a: Date, b: Date): number {
  return Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY)
}

/** Portal payout number for a business day (daily payouts are numbered one per day). */
export function payoutNo(day: Date): number {
  return Math.max(1, daysBetween(PAYOUT_EPOCH, day))
}

function floorStep(n: number): number {
  return Math.max(0, Math.floor(n / PV_STEP) * PV_STEP)
}

function lineOf(tx: Transaction, type: IncomeType): IncomeLine {
  const b = tx.breakdown ?? { gross: tx.amount, tds: 0, admin: 0, net: tx.amount }
  return { type, gross: b.gross, tds: b.tds, admin: b.admin, net: b.net }
}

/** Same-type credits on one day collapse into one line. */
function mergeLines(lines: readonly IncomeLine[]): IncomeLine[] {
  return DAILY_TYPES.concat('reward')
    .map((type) => {
      const own = lines.filter((l) => l.type === type)
      return own.reduce<IncomeLine>(
        (s, l) => ({ type, gross: s.gross + l.gross, tds: s.tds + l.tds, admin: s.admin + l.admin, net: s.net + l.net }),
        { type, gross: 0, tds: 0, admin: 0, net: 0 },
      )
    })
    .filter((l) => l.gross > 0)
}

interface BusinessDay {
  day: Date
  lines: IncomeLine[]
  reward: IncomeLine[]
}

/** Income credits (completed, not failed) grouped by local business day, oldest first, gaps filled. */
function businessDays(txs: readonly Transaction[], today: Date): BusinessDay[] {
  const income = txs.filter((tx) => tx.direction === 'credit' && tx.status === 'completed' && (DAILY_TYPES.includes(tx.type as IncomeType) || tx.type === 'reward'))
  if (income.length === 0) return []
  const first = income.reduce((min, tx) => (tx.createdAt < min ? tx.createdAt : min), income[0]!.createdAt)
  const start = startOfDay(new Date(first))
  const count = Math.max(0, daysBetween(start, today)) + 1
  const byDay = new Map<number, Transaction[]>()
  income.forEach((tx) => {
    const key = startOfDay(new Date(tx.createdAt)).getTime()
    byDay.set(key, [...(byDay.get(key) ?? []), tx])
  })
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    const own = byDay.get(day.getTime()) ?? []
    return {
      day,
      lines: mergeLines(own.filter((tx) => tx.type !== 'reward').map((tx) => lineOf(tx, tx.type as IncomeType))),
      reward: mergeLines(own.filter((tx) => tx.type === 'reward').map((tx) => lineOf(tx, 'reward'))),
    }
  })
}

/** Signed carry-forward: positive = right leg holds the leftover PV, negative = left leg. */
function legsOf(signed: number): LegPair {
  return signed >= 0 ? { left: 0, right: signed } : { left: -signed, right: 0 }
}

/**
 * Carry-forward path that ends exactly on today's team carry-forward. Built backwards:
 * a quiet day can only have added PV to the stronger leg, a matching day can have consumed
 * up to the matched PV (or flipped the stronger leg). Forward, that reads naturally:
 * leftover PV builds up on quiet days and gets used when the other leg catches up.
 */
function carryPath(matched: readonly number[], endSigned: number): number[] {
  const rand = mulberry32(0x5f17c0de)
  const path = new Array<number>(matched.length + 1)
  path[matched.length] = endSigned
  for (let i = matched.length - 1; i >= 0; i -= 1) {
    const cf = path[i + 1]!
    const m = matched[i]!
    const side = cf === 0 ? (rand() < 0.5 ? 1 : -1) : Math.sign(cf)
    if (m === 0) {
      path[i] = side * floorStep(Math.abs(cf) * (0.72 + 0.28 * rand()))
    } else if (rand() < 0.18) {
      path[i] = -side * floorStep(m * (0.2 + 0.6 * rand()))
    } else {
      path[i] = side * floorStep(Math.abs(cf) + m * (0.15 + 0.6 * rand()))
    }
  }
  return path
}

function flowFor(bfSigned: number, cfSigned: number, matched: number): PvFlow {
  const bf = legsOf(bfSigned)
  const cf = legsOf(cfSigned)
  const total = { left: matched + cf.left, right: matched + cf.right }
  return { bf, fresh: { left: total.left - bf.left, right: total.right - bf.right }, total, matched, cf }
}

function sumLines(lines: readonly IncomeLine[]) {
  const gross = lines.reduce((s, l) => s + l.gross, 0)
  const tds = lines.reduce((s, l) => s + l.tds, 0)
  const admin = lines.reduce((s, l) => s + l.admin, 0)
  return { gross, tds, admin, net: lines.reduce((s, l) => s + l.net, 0) }
}

function makePayout(day: Date, kind: CommissionKind, lines: IncomeLine[], pv: PvFlow | null, matchingIncome: number): Payout {
  const no = payoutNo(day)
  const t = sumLines(lines)
  const iso = day.toISOString()
  return {
    id: kind === 'daily' ? String(no) : `${no}-reward`,
    no,
    kind,
    startDate: iso,
    endDate: iso,
    totalIncome: t.gross,
    tds: t.tds,
    admin: t.admin,
    totalDeduction: t.tds + t.admin,
    bfAmount: 0,
    cfAmount: 0,
    netAmount: t.net,
    lines,
    pv,
    matchingIncome,
    rate: MATCHING_RATE_PER_PV,
  }
}

/** Whole My Commission dataset from income credits + today's team carry-forward. */
export function buildCommission(txs: readonly Transaction[], team: TeamSummary, now: Date = new Date()): CommissionReport {
  const today = startOfDay(now)
  const days = businessDays(txs, today)
  const pairGross = days.map((d) => d.lines.filter((l) => PAIR_TYPES.includes(l.type)).reduce((s, l) => s + l.gross, 0))
  const matched = pairGross.map((g) => g / MATCHING_RATE_PER_PV)
  const endSigned = team.right.carryForwardPV - team.left.carryForwardPV
  const path = carryPath(matched, endSigned)

  const payouts: Payout[] = []
  const pvDays: PvDay[] = []
  days.forEach((d, i) => {
    const flow = flowFor(path[i]!, path[i + 1]!, matched[i]!)
    const moved = flow.fresh.left + flow.fresh.right > 0
    if (moved) pvDays.push({ no: payoutNo(d.day), date: d.day.toISOString(), flow, income: pairGross[i]! })
    // Business today is paid to the bank tomorrow: it is the Dashboard's "next payout", not a ledger row yet.
    if (d.day.getTime() >= today.getTime()) return
    if (d.lines.length > 0) payouts.push(makePayout(d.day, 'daily', d.lines, flow, pairGross[i]!))
    if (d.reward.length > 0) payouts.push(makePayout(d.day, 'reward', d.reward, null, 0))
  })
  return { payouts: payouts.reverse(), pvDays: pvDays.reverse(), rate: MATCHING_RATE_PER_PV }
}

/** TDS Details: one row per payout per income type. */
export function tdsRows(payouts: readonly Payout[]): TdsRow[] {
  return payouts.flatMap((p) =>
    p.lines.map((l) => ({
      id: `${p.id}-${l.type}`,
      payoutId: p.id,
      no: p.no,
      kind: p.kind,
      from: p.startDate,
      to: p.endDate,
      type: l.type,
      gross: l.gross,
      tds: l.tds,
      rate: PAYOUT.tdsRate,
    })),
  )
}

/** Schemes & Offers: required vs actual PV per tier for the running scheme. */
export function schemeReport(now: Date = new Date()): SchemeReport {
  const from = new Date(`${CURRENT_OFFER.from}T00:00:00`)
  const to = new Date(`${CURRENT_OFFER.to}T23:59:59`)
  const status = now < from ? 'upcoming' : now > to ? 'closed' : 'active'
  const actual = { left: CURRENT_OFFER.progress.left, right: CURRENT_OFFER.progress.right }
  const tiers = CURRENT_OFFER.tiers.map((tier) => {
    const ratio = Math.min(actual.left / tier.pv, actual.right / tier.pv)
    const achievement = Math.min(100, Math.floor(ratio * 100))
    return {
      key: tier.key,
      required: { left: tier.pv, right: tier.pv },
      actual,
      achievement,
      achieved: achievement >= 100,
      short: { left: Math.max(0, tier.pv - actual.left), right: Math.max(0, tier.pv - actual.right) },
    }
  })
  return {
    id: CURRENT_OFFER.id,
    from: from.toISOString(),
    to: to.toISOString(),
    status,
    daysLeft: status === 'active' ? Math.max(0, daysBetween(now, to)) : 0,
    actual,
    tiers,
  }
}
