import { between, mulberry32, pick } from '@/lib/random'
import type {
  AppNotification,
  Dashboard,
  DownlineMember,
  FeedItem,
  IncomePoint,
  IncomeType,
  Member,
  MemberStatus,
  Order,
  PackageId,
  Period,
  Side,
  TeamNode,
  TeamSummary,
  Ticket,
  Transaction,
} from '@/types/domain'
import { BASE_PACKAGE_ID, JOIN_PACKAGES, PRODUCTS, RANKS, payoutDeductions } from './catalog'
import { MATCHING_RATE_PER_PV, payoutNo } from './commission'
import { CITIES, FIRST_NAMES, LAST_NAMES } from './names'

export interface Db {
  member: Member
  dashboard: Dashboard
  team: TeamSummary
  tree: TeamNode
  downline: DownlineMember[]
  transactions: Transaction[]
  orders: Order[]
  notifications: AppNotification[]
  tickets: Ticket[]
  feed: FeedItem[]
}

const DAY = 86_400_000
const HISTORY_DAYS = 730
const TX_DAYS = 120

type Rand = () => number

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function isoAt(day: Date, rand: Rand): string {
  const t = new Date(day.getTime() + between(rand, 9, 20) * 3_600_000 + between(rand, 0, 59) * 60_000)
  return t.toISOString()
}

function round(n: number, step = 10): number {
  return Math.round(n / step) * step
}

/** PV a member holds from their joining kit (0.5 / 1 / 2). */
function packagePv(id: string): number {
  return JOIN_PACKAGES.find((p) => p.id === id)?.pv ?? 0
}

/** Pair income for a day: matched PV in 0.5 steps (at least one half PV) × the rate. */
function pairIncome(approxGross: number): number {
  const matched = Math.max(0.5, Math.round((approxGross / MATCHING_RATE_PER_PV) * 2) / 2)
  return matched * MATCHING_RATE_PER_PV
}

const deductions = payoutDeductions

// ───────────────────────────── member ─────────────────────────────

function buildMember(today: Date): Member {
  const joined = new Date(today.getTime() - 412 * DAY)
  return {
    id: 'm_me',
    memberId: 'SI8041203',
    firstName: 'Ramesh',
    lastName: 'Patil',
    phone: '+91 98765 43210',
    email: 'ramesh.patil@example.com',
    gender: 'male',
    dob: '1984-07-12',
    joinedAt: joined.toISOString(),
    activatedAt: new Date(joined.getTime() + 2 * DAY).toISOString(),
    status: 'active',
    rank: 'silver',
    kyc: 'verified',
    kycDocuments: [
      { kind: 'pan', status: 'verified', maskedNumber: 'ABXPP••••K', updatedAt: joined.toISOString() },
      { kind: 'aadhaar', status: 'verified', maskedNumber: '•••• •••• 4821', updatedAt: joined.toISOString() },
      { kind: 'bank_proof', status: 'verified', updatedAt: joined.toISOString() },
      { kind: 'photo', status: 'verified', updatedAt: joined.toISOString() },
    ],
    sponsor: { memberId: 'SI2741188', name: 'Vikram Deshmukh' },
    placement: { parentMemberId: 'SI2741188', side: 'left' },
    package: { name: 'business-kit', amount: 6400 },
    address: {
      line1: 'Plot 14, Ganesh Nagar',
      landmark: 'Near Gangapur Road',
      city: 'Nashik',
      state: 'Maharashtra',
      pincode: '422013',
      country: 'India',
    },
    bank: { bankName: 'State Bank of India', holder: 'RAMESH PATIL', accountLast4: '7781', ifsc: 'SBIN0001234', verified: true },
    nominee: { name: 'Sunita Patil', relation: 'spouse', dob: '1987-03-02' },
    avatarHue: 152,
    photoUrl: '/demo/member-photo.jpg',
  }
}

// ───────────────────────────── team ─────────────────────────────

let memberSeq = 8_100_000

function newMemberId(rand: Rand): string {
  memberSeq += between(rand, 17, 913)
  return `SI${memberSeq}`
}

function randomStatus(rand: Rand): MemberStatus {
  const r = rand()
  if (r < 0.72) return 'active'
  if (r < 0.82) return 'pending'
  return 'inactive'
}

interface PersonSeed {
  name: string
  city: string
  hue: number
}

function person(rand: Rand): PersonSeed {
  return {
    name: `${pick(rand, FIRST_NAMES)} ${pick(rand, LAST_NAMES)}`,
    city: pick(rand, CITIES),
    hue: between(rand, 0, 359),
  }
}

function makeNode(rand: Rand, today: Date, side: Side, level: number): TeamNode {
  const p = person(rand)
  const status = level === 1 ? 'active' : randomStatus(rand)
  // Draw kept so the seeded team (names, IDs) stays identical; real PV comes from the package in withPurchases.
  const pv = status === 'active' ? between(rand, 10, 40) * 10 : 0
  const ageDays = between(rand, 30 + (3 - level) * 60, 380 - level * 40)
  const memberId = newMemberId(rand)
  return {
    id: `n_${memberId}`,
    memberId,
    name: p.name,
    side,
    status,
    joinedAt: new Date(today.getTime() - ageDays * DAY).toISOString(),
    rank: level === 1 ? 'bronze' : 'starter',
    city: p.city,
    pv,
    bv: Math.round(pv * 0.9),
    downlineCount: 0,
    avatarHue: p.hue,
    left: null,
    right: null,
  }
}

/** Three visible levels under the member; one open slot per leg at level 3. */
function buildVisibleTree(rand: Rand, today: Date, root: TeamNode): TeamNode {
  const openSlots = new Set(['L-L-R', 'R-R-L'])
  const grow = (side: Side, level: number, path: string): TeamNode | null => {
    if (level > 3 || openSlots.has(path)) return null
    const node = makeNode(rand, today, side, level)
    return {
      ...node,
      left: grow(side, level + 1, `${path}-L`),
      right: grow(side, level + 1, `${path}-R`),
    }
  }
  return { ...root, left: grow('left', 1, 'L'), right: grow('right', 1, 'R') }
}

function leaves(node: TeamNode | null, depth: number, out: TeamNode[] = []): TeamNode[] {
  if (!node) return out
  if (depth === 3) {
    out.push(node)
    return out
  }
  leaves(node.left, depth + 1, out)
  leaves(node.right, depth + 1, out)
  return out
}

function withCounts(node: TeamNode | null, deepCounts: Map<string, number>): TeamNode | null {
  if (!node) return null
  const left = withCounts(node.left, deepCounts)
  const right = withCounts(node.right, deepCounts)
  const fromChildren = (left ? left.downlineCount + 1 : 0) + (right ? right.downlineCount + 1 : 0)
  return { ...node, left, right, downlineCount: fromChildren + (deepCounts.get(node.id) ?? 0) }
}

/** A downline row before its purchase details (package, confirm date) are attached. */
type RawMember = Omit<DownlineMember, 'confirmedAt' | 'packageId' | 'currentPackageId'>

function flatten(node: TeamNode | null, level: number, sponsor: string, out: RawMember[]): RawMember[] {
  if (!node) return out
  out.push({
    id: node.id,
    memberId: node.memberId,
    name: node.name,
    side: node.side,
    level,
    status: node.status,
    rank: node.rank,
    city: node.city,
    joinedAt: node.joinedAt,
    pv: node.pv,
    sponsorMemberId: sponsor,
    isDirect: level === 1,
    avatarHue: node.avatarHue,
    phoneMasked: `+91 ••••• ••${String(node.memberId).slice(-3)}`,
  })
  flatten(node.left, level + 1, node.memberId, out)
  flatten(node.right, level + 1, node.memberId, out)
  return out
}

/**
 * Purchase details use their own PRNG stream, so adding them leaves every other seeded
 * value (team, income, payouts) exactly as it was.
 */
const PURCHASE_SEED = 20261203
const PACKAGE_WEIGHTS: readonly [PackageId, number][] = [
  ['starter-kit', 0.5],
  ['business-kit', 0.35],
  ['pro-kit', 0.15],
]

function pickPackage(rand: Rand): PackageId {
  let r = rand()
  for (const [id, w] of PACKAGE_WEIGHTS) {
    if (r < w) return id
    r -= w
  }
  return 'starter-kit'
}

function upgradeOf(id: PackageId): PackageId {
  const i = JOIN_PACKAGES.findIndex((p) => p.id === id)
  return JOIN_PACKAGES[Math.min(i + 1, JOIN_PACKAGES.length - 1)]?.id ?? id
}

/**
 * Sponsor line (generation tree). Deep members were all credited to the level-3 member above
 * them; in a real team some of them were introduced by earlier joiners further down, so the
 * generation tree runs several levels deep. A sponsor always joined earlier and sits higher.
 */
function withSponsorLines(list: readonly RawMember[], selfId: string): RawMember[] {
  const rand = mulberry32(PURCHASE_SEED + 1)
  const byJoin = [...list].sort((a, b) => a.joinedAt.localeCompare(b.joinedAt))
  const sponsorOf = new Map<string, string>()
  byJoin.forEach((m, i) => {
    if (!m.id.startsWith('d_') || m.sponsorMemberId === selfId) return
    // Same leaf batch (same original sponsor) = same part of the binary leg.
    const candidates = byJoin.slice(0, i).filter((c) => c.id.startsWith('d_') && c.sponsorMemberId === m.sponsorMemberId && c.level < m.level)
    if (candidates.length > 0 && rand() < 0.55) sponsorOf.set(m.memberId, pick(rand, candidates).memberId)
  })
  return list.map((m) => (sponsorOf.has(m.memberId) ? { ...m, sponsorMemberId: sponsorOf.get(m.memberId) as string } : m))
}

/**
 * Pending = Unpaid (no confirm date, no PV). Active and inactive members bought their kit, so
 * they hold its PV (an upgrade lifts it to the new kit's PV).
 */
function withPurchases(list: readonly RawMember[], today: Date): DownlineMember[] {
  const rand = mulberry32(PURCHASE_SEED)
  return list.map((m) => {
    const packageId = pickPackage(rand)
    const joined = new Date(m.joinedAt).getTime()
    const delayH = between(rand, 2, 96)
    const upgraded = rand() < 0.18
    // Unpaid: still on the free PACKAGE 1 (the kit draw above stays so the seed is unchanged).
    if (m.status === 'pending') return { ...m, packageId: BASE_PACKAGE_ID, currentPackageId: BASE_PACKAGE_ID, pv: 0 }
    const at = joined + delayH * 3_600_000
    const confirmedAt = new Date(at < today.getTime() ? at : joined + 2 * 3_600_000).toISOString()
    const currentPackageId = upgraded ? upgradeOf(packageId) : packageId
    return { ...m, packageId, currentPackageId, confirmedAt, pv: packagePv(currentPackageId) }
  })
}

/** Tree nodes show the same PV as their My Downline row. */
function withPv(node: TeamNode | null, pvById: ReadonlyMap<string, number>): TeamNode | null {
  if (!node) return null
  const pv = pvById.get(node.memberId) ?? node.pv
  return { ...node, pv, bv: Math.round(pv * 0.9), left: withPv(node.left, pvById), right: withPv(node.right, pvById) }
}

/** GST invoices are raised when the order is packed (20 h after placing). Indian FY runs April–March. */
function invoiceFor(orderCreatedAt: string, seq: number): { number: string; date: string } {
  const date = new Date(new Date(orderCreatedAt).getTime() + 20 * 3_600_000)
  const startYear = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1
  const fy = `${String(startYear % 100).padStart(2, '0')}-${String((startYear + 1) % 100).padStart(2, '0')}`
  return { number: `SIPL/${fy}/${String(612 + seq * 29).padStart(5, '0')}`, date: date.toISOString() }
}

function buildTeam(rand: Rand, today: Date, member: Member) {
  const root: TeamNode = {
    id: member.id,
    memberId: member.memberId,
    name: `${member.firstName} ${member.lastName}`,
    side: 'left',
    status: 'active',
    joinedAt: member.joinedAt,
    rank: member.rank,
    city: member.address.city,
    pv: packagePv(member.package.name),
    bv: 0,
    downlineCount: 0,
    avatarHue: member.avatarHue,
    left: null,
    right: null,
  }
  const visible = buildVisibleTree(rand, today, root)
  const target = { left: 47, right: 39 }
  const deepCounts = new Map<string, number>()
  const downline: RawMember[] = []

  ;(['left', 'right'] as const).forEach((side) => {
    const legRoot = side === 'left' ? visible.left : visible.right
    const legLeaves = leaves(legRoot, 1)
    const visibleCount = flatten(legRoot, 1, member.memberId, []).length
    let remaining = target[side] - visibleCount
    legLeaves.forEach((leaf, i) => {
      const share = i === legLeaves.length - 1 ? remaining : between(rand, 6, Math.max(7, Math.floor(remaining / 2)))
      remaining -= share
      deepCounts.set(leaf.id, share)
      for (let k = 0; k < share; k += 1) {
        const p = person(rand)
        const status = randomStatus(rand)
        // Draw kept so the seeded team stays identical; real PV comes from the package in withPurchases.
        const pv = status === 'active' ? between(rand, 10, 20) * 10 : 0
        const recent = k < 2 && i === 0
        const ageDays = recent ? between(rand, 0, 6) : between(rand, 7, 300)
        downline.push({
          id: `d_${side}_${i}_${k}`,
          memberId: newMemberId(rand),
          name: p.name,
          side,
          level: between(rand, 4, 7),
          status: recent ? 'pending' : status,
          rank: 'starter',
          city: p.city,
          joinedAt: new Date(today.getTime() - ageDays * DAY - between(rand, 1, 10) * 3_600_000).toISOString(),
          pv: recent ? 0 : pv,
          // A direct sits deep through spillover, but was still sponsored by the member.
          sponsorMemberId: k === 0 && i === 1 ? member.memberId : leaf.memberId,
          isDirect: k === 0 && i === 1,
          avatarHue: p.hue,
          phoneMasked: `+91 ••••• •••${between(rand, 10, 99)}`,
        })
      }
    })
  })

  const counted = withCounts(visible, deepCounts) as TeamNode
  const all = [...flatten(counted.left, 1, member.memberId, []), ...flatten(counted.right, 1, member.memberId, []), ...downline]
  const enriched = withPurchases(withSponsorLines(all, member.memberId), today)
  const tree = withPv(counted, new Map(enriched.map((m) => [m.memberId, m.pv]))) as TeamNode
  return { tree, downline: enriched.sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)) }
}

function summarize(downline: DownlineMember[], today: Date): TeamSummary {
  const leg = (side: Side) => {
    const members = downline.filter((m) => m.side === side)
    const pv = members.reduce((s, m) => s + m.pv, 0)
    return {
      count: members.length,
      active: members.filter((m) => m.status === 'active').length,
      confirmed: members.filter((m) => m.confirmedAt !== undefined).length,
      pv,
      bv: Math.round(pv * 0.9),
    }
  }
  const left = leg('left')
  const right = leg('right')
  const joinsByDay = Array.from({ length: 14 }, (_, i) => {
    const dayStart = today.getTime() - (13 - i) * DAY
    return downline.filter((m) => {
      const t = new Date(m.joinedAt).getTime()
      return t >= dayStart && t < dayStart + DAY
    }).length
  })
  return {
    total: downline.length,
    active: downline.filter((m) => m.status === 'active').length,
    pending: downline.filter((m) => m.status === 'pending').length,
    directs: downline.filter((m) => m.isDirect).length,
    newThisWeek: downline.filter((m) => today.getTime() - new Date(m.joinedAt).getTime() < 7 * DAY).length,
    left: { ...left, carryForwardPV: Math.max(0, left.pv - right.pv) },
    right: { ...right, carryForwardPV: Math.max(0, right.pv - left.pv) },
    joinsByDay,
  }
}

// ───────────────────────────── income (paid to bank) ─────────────────────────────

interface DayIncome {
  day: Date
  parts: { type: IncomeType; gross: number }[]
}

function synthIncome(rand: Rand, today: Date): DayIncome[] {
  return Array.from({ length: HISTORY_DAYS }, (_, i) => {
    const day = new Date(today.getTime() - (HISTORY_DAYS - 1 - i) * DAY)
    const t = i / (HISTORY_DAYS - 1)
    const parts: { type: IncomeType; gross: number }[] = []
    if (day.getDay() === 1) parts.push({ type: 'binary', gross: pairIncome((700 + 1500 * t ** 1.2) * (0.75 + 0.5 * rand())) })
    if (i % 10 === 4) parts.push({ type: 'matching', gross: pairIncome((240 + 620 * t) * (0.7 + 0.6 * rand())) })
    if (rand() < 0.42) parts.push({ type: 'level', gross: round((40 + 170 * t) * (0.6 + 0.8 * rand())) })
    if (rand() < 0.16) parts.push({ type: 'repurchase', gross: round((60 + 300 * t) * rand() + 40) })
    return { day, parts }
  })
}

function netOf(d: DayIncome): number {
  return d.parts.reduce((s, p) => s + deductions(p.gross).net, 0)
}

function bucket(days: DayIncome[], size: number): IncomePoint[] {
  const out: IncomePoint[] = []
  for (let i = 0; i < days.length; i += size) {
    const chunk = days.slice(i, i + size)
    out.push({ date: (chunk[0] as DayIncome).day.toISOString(), amount: chunk.reduce((s, d) => s + netOf(d), 0) })
  }
  return out
}

function seriesFor(history: DayIncome[]): { series: Record<Period, IncomePoint[]>; previousSeries: Record<Period, IncomePoint[]> } {
  const window = (len: number, offset: number) => history.slice(history.length - len - offset, history.length - offset)
  const cfg: Record<Period, { len: number; size: number }> = {
    '7d': { len: 7, size: 1 },
    '30d': { len: 30, size: 1 },
    '90d': { len: 90, size: 1 },
    '1y': { len: 364, size: 7 },
  }
  const series = {} as Record<Period, IncomePoint[]>
  const previousSeries = {} as Record<Period, IncomePoint[]>
  ;(Object.keys(cfg) as Period[]).forEach((p) => {
    const { len, size } = cfg[p]
    series[p] = bucket(window(len, 0), size)
    previousSeries[p] = bucket(window(len, len), size)
  })
  return { series, previousSeries }
}

/** Income credits per payout. Net goes straight to the member's bank (no e-wallet). */
function buildIncomeTransactions(rand: Rand, today: Date, history: DayIncome[]): Transaction[] {
  const events: Transaction[] = []
  let seq = 0
  const ref = (day: Date) => `TXN${day.getFullYear()}${String(day.getMonth() + 1).padStart(2, '0')}${String(day.getDate()).padStart(2, '0')}${String(++seq).padStart(3, '0')}`

  history.slice(-TX_DAYS).forEach((d) => {
    d.parts.forEach((p) => {
      const b = deductions(p.gross)
      events.push({ id: `tx_${seq + 1}`, type: p.type, direction: 'credit', amount: b.net, status: 'completed', createdAt: isoAt(d.day, rand), reference: ref(d.day), breakdown: b })
    })
  })

  const rewardDay = new Date(today.getTime() - 78 * DAY)
  const reward = deductions(5000)
  events.push({ id: 'tx_reward', type: 'reward', direction: 'credit', amount: reward.net, status: 'completed', createdAt: isoAt(rewardDay, rand), reference: ref(rewardDay), breakdown: reward })

  return events.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

function buildOrders(rand: Rand, today: Date): Order[] {
  const plan: { ago: number; lines: [string, number][]; status: Order['status']; pay: Order['paymentMethod'] }[] = [
    // Real packs are bundles (₹3,300–6,100 each), so members buy one at a time.
    { ago: 95, lines: [['bm-e20', 1]], status: 'delivered', pay: 'upi' },
    { ago: 61, lines: [['bm-enhancer', 1], ['coolant-ll', 1]], status: 'delivered', pay: 'upi' },
    { ago: 33, lines: [['lube-4t', 1]], status: 'delivered', pay: 'upi' },
    { ago: 4, lines: [['bm-diesel', 1]], status: 'shipped', pay: 'upi' },
    // A year of repurchase, so the Dashboard's Order Section has every status to count.
    { ago: 1, lines: [['coolant-ll', 1]], status: 'placed', pay: 'upi' },
    { ago: 2, lines: [['e20-250x4', 1]], status: 'packed', pay: 'upi' },
    { ago: 12, lines: [['lube-4t', 1]], status: 'return_requested', pay: 'upi' },
    { ago: 127, lines: [['bm-e20', 1]], status: 'delivered', pay: 'upi' },
    { ago: 158, lines: [['diesel-250x4', 1]], status: 'delivered', pay: 'upi' },
    { ago: 191, lines: [['coolant-ll', 2]], status: 'returned', pay: 'upi' },
    { ago: 224, lines: [['bm-enhancer', 1]], status: 'delivered', pay: 'upi' },
    { ago: 262, lines: [['e20-250x8', 1]], status: 'delivered', pay: 'upi' },
    { ago: 301, lines: [['bm-e20', 1]], status: 'delivered', pay: 'upi' },
  ]
  return plan.map((o, i) => {
    const day = new Date(today.getTime() - o.ago * DAY)
    const lines = o.lines.map(([productId, qty]) => {
      const p = PRODUCTS.find((x) => x.id === productId)!
      return { productId, qty, price: p.price, pv: p.pv, bv: p.bv }
    })
    const createdAt = isoAt(day, rand)
    return {
      id: `ORD-${24180 + i * 37}`,
      createdAt,
      lines,
      total: lines.reduce((s, l) => s + l.price * l.qty, 0),
      pv: lines.reduce((s, l) => s + l.pv * l.qty, 0),
      bv: lines.reduce((s, l) => s + l.bv * l.qty, 0),
      status: o.status,
      paymentMethod: o.pay,
      deliveredAt: o.status === 'delivered' ? new Date(day.getTime() + 4 * DAY).toISOString() : undefined,
      invoice: o.status === 'placed' ? undefined : invoiceFor(createdAt, i),
    }
  })
}

function buildDashboard(today: Date, history: DayIncome[], team: TeamSummary, txs: Transaction[]): Dashboard {
  const thisMonth = history.filter((d) => d.day.getMonth() === today.getMonth() && d.day.getFullYear() === today.getFullYear())
  const lastMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1)
  const lastMonth = history.filter((d) => d.day.getMonth() === lastMonthDate.getMonth() && d.day.getFullYear() === lastMonthDate.getFullYear())
  const types: IncomeType[] = ['binary', 'matching', 'level', 'repurchase']
  // Rolling 30 days, not calendar month: on the 1st a calendar breakdown would be empty.
  const last30 = history.filter((d) => today.getTime() - d.day.getTime() < 30 * DAY)
  const breakdown = types.map((type) => ({
    type,
    amount: last30.reduce((s, d) => s + d.parts.filter((p) => p.type === type).reduce((a, p) => a + deductions(p.gross).net, 0), 0),
  }))
  const lifetime = (['binary', 'matching', 'level', 'repurchase', 'reward'] as const).map((type) => ({
    type,
    amount: txs.filter((t) => t.type === type && t.direction === 'credit' && t.status === 'completed').reduce((s, t) => s + t.amount, 0),
  }))
  // Daily payout: today's business is paid to the bank tomorrow.
  const todays = history.find((d) => d.day.getTime() === today.getTime())
  const gold = RANKS.find((r) => r.id === 'gold')!
  return {
    incomeThisMonth: thisMonth.reduce((s, d) => s + netOf(d), 0),
    incomeLastMonth: lastMonth.reduce((s, d) => s + netOf(d), 0),
    totalEarned: lifetime.reduce((s, l) => s + l.amount, 0),
    pendingPayout: todays ? netOf(todays) : 0,
    nextPayoutDate: new Date(today.getTime() + DAY).toISOString(),
    ...seriesFor(history),
    breakdown,
    lifetime,
    rankProgress: {
      current: 'silver',
      next: 'gold',
      leftPV: team.left.pv,
      rightPV: team.right.pv,
      matchedPV: Math.min(team.left.pv, team.right.pv),
      targetPV: gold.matchedPV,
    },
  }
}

// ───────────────────────────── feeds ─────────────────────────────

/**
 * The portal's own member notifications, in its wording, for the demo member. The registration
 * message on the portal also prints the password in plain text; the app never shows it.
 */
function buildNotifications(now: Date, member: Member, txs: Transaction[], orders: Order[]): AppNotification[] {
  const today = startOfDay(now)
  const name = `${member.firstName} ${member.lastName}`.toUpperCase()
  const at = (day: Date, h: number, m: number, sec = 0) => new Date(day.getTime() + ((h * 60 + m) * 60 + sec) * 1000).toISOString()
  const daysAgo = (n: number) => new Date(today.getTime() - n * DAY)

  // Payout days are business days with commission (not the reward credit), closed before today.
  const payoutDays = [...new Set(txs.filter((t) => t.type !== 'reward').map((t) => startOfDay(new Date(t.createdAt)).getTime()))]
    .filter((d) => d < today.getTime())
    .sort((x, y) => y - x)
  const latest = payoutDays[0]
  const monthBack = latest === undefined ? undefined : payoutDays.find((d) => d <= latest - 31 * DAY)
  const payout = (id: string, dayMs: number | undefined, read: boolean): AppNotification | null => {
    if (dayMs === undefined) return null
    const day = new Date(dayMs)
    const no = payoutNo(day)
    // Generated the next morning for the day's business.
    return { id, kind: 'payout', key: 'payout_generated', params: { no, date: day.toISOString() }, createdAt: at(new Date(dayMs + DAY), 10, 4, 18), read, href: `/app/commission/ledger/${no}` }
  }

  const delivered = orders.find((o) => o.status === 'delivered' && o.deliveredAt)
  const confirmed = new Date(member.activatedAt)
  const joined = new Date(member.joinedAt)
  const list: (AppNotification | null)[] = [
    payout('nt1', latest, false),
    { id: 'nt2', kind: 'account', key: 'profile_updated', params: { first: member.firstName.toUpperCase(), name }, createdAt: at(daysAgo(12), 15, 26, 29), read: false, href: '/app/account/profile' },
    { id: 'nt3', kind: 'account', key: 'profile_updated', params: { first: member.firstName.toUpperCase(), name }, createdAt: at(daysAgo(12), 15, 26, 5), read: true, href: '/app/account/profile' },
    payout('nt4', monthBack, true),
    delivered?.deliveredAt
      ? { id: 'nt5', kind: 'order', key: 'order_delivered', params: { name, orderId: delivered.id }, createdAt: at(startOfDay(new Date(delivered.deliveredAt)), 18, 47, 28), read: true, href: `/app/orders/${delivered.id}` }
      : null,
    delivered
      ? { id: 'nt6', kind: 'order', key: 'order_shipped', params: { name, orderId: delivered.id }, createdAt: at(new Date(startOfDay(new Date(delivered.createdAt)).getTime() + DAY), 18, 47, 26), read: true, href: `/app/orders/${delivered.id}` }
      : null,
    { id: 'nt7', kind: 'upgrade', key: 'package_upgraded', params: { package: member.package.name, date: confirmed.toISOString(), oldAmount: 0, newAmount: member.package.amount }, createdAt: at(startOfDay(confirmed), 22, 59, 22), read: true, href: '/app/upgrade' },
    { id: 'nt8', kind: 'welcome', key: 'registered', params: { name, memberId: member.memberId }, createdAt: at(startOfDay(joined), 16, 38, 42), read: true, href: '/app/account/profile' },
  ]
  return list.filter((n): n is AppNotification => n !== null).sort((x, y) => y.createdAt.localeCompare(x.createdAt))
}

function buildTickets(now: Date): Ticket[] {
  const at = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3_600_000).toISOString()
  return [
    {
      id: 'TKT-3051',
      subject: 'Payout not received in bank',
      category: 'payout',
      status: 'in_progress',
      createdAt: at(30),
      updatedAt: at(4),
      messages: [
        { from: 'me', body: 'Payout No.198 shows paid in the ledger but the amount is not in my SBI account yet.', at: at(30) },
        { from: 'support', body: 'Namaste Ramesh ji. The bank batch was released at 6 PM. It will reflect within 24 hours. We will update you here.', at: at(4) },
      ],
    },
    {
      id: 'TKT-2988',
      subject: 'Wrong spelling of nominee name',
      category: 'account',
      status: 'resolved',
      createdAt: at(24 * 19),
      updatedAt: at(24 * 17),
      messages: [
        { from: 'me', body: 'Nominee name should be Sunita, not Sunitha.', at: at(24 * 19) },
        { from: 'support', body: 'Corrected. Please check your profile.', at: at(24 * 17) },
      ],
    },
    {
      id: 'TKT-2814',
      subject: 'One bottle leaking in delivery',
      category: 'order',
      status: 'resolved',
      createdAt: at(24 * 30),
      updatedAt: at(24 * 27),
      messages: [
        { from: 'me', body: 'One E-20 bottle was leaking when parcel came.', at: at(24 * 30) },
        { from: 'support', body: 'Sorry for this. Replacement dispatched with order ORD-24254.', at: at(24 * 27) },
      ],
    },
  ]
}

function buildFeed(today: Date): FeedItem[] {
  const d = (days: number) => new Date(today.getTime() + days * DAY).toISOString()
  return [
    { id: 'f1', kind: 'event', key: 'nashik_meet', date: d(6), city: 'Nashik', tone: 'sprout' },
    { id: 'f2', kind: 'news', key: 'e20_launch', date: d(-2), tone: 'amber' },
    { id: 'f3', kind: 'event', key: 'award_night', date: d(19), city: 'Pune', tone: 'violet' },
    { id: 'f4', kind: 'news', key: 'kyc_drive', date: d(-6), tone: 'sky' },
    { id: 'f5', kind: 'news', key: 'new_lube', date: d(-15), tone: 'rose' },
  ]
}

// ───────────────────────────── entry ─────────────────────────────

export function createSeed(now: Date = new Date()): Db {
  const rand = mulberry32(20261130)
  memberSeq = 8_100_000
  const today = startOfDay(now)
  const member = buildMember(today)
  const { tree, downline } = buildTeam(rand, today, member)
  const team = summarize(downline, today)
  const history = synthIncome(rand, today)
  const orders = buildOrders(rand, today)
  const transactions = buildIncomeTransactions(rand, today, history)
  const dashboard = buildDashboard(today, history, team, transactions)
  return {
    member,
    dashboard,
    team,
    tree,
    downline,
    transactions,
    orders,
    notifications: buildNotifications(now, member, transactions, orders),
    tickets: buildTickets(now),
    feed: buildFeed(today),
  }
}
