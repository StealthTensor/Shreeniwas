import { z } from 'zod'
import { BASE_PACKAGE_ID, PRODUCTS, productById } from '@/data/catalog'
import { stateByCode } from '@/data/india'
import { createSeed, type Db } from '@/data/seed'
import { buildCommission, schemeReport, tdsRows, type FundRow, type Payout, type PvDay, type SchemeReport, type TdsRow } from '@/data/commission'
import type {
  AppNotification,
  CartLine,
  Dashboard,
  DownlineMember,
  FeedItem,
  Invoice,
  Member,
  NewMemberInput,
  Order,
  Product,
  Side,
  TeamNode,
  TeamSummary,
  Ticket,
  TicketCategory,
} from '@/types/domain'

/**
 * Mock repository. Same async surface a real backend client would expose, so screens
 * never know the difference. State changes replace objects — nothing is mutated in place.
 */

let db: Db = createSeed()

const BASE_LATENCY = 220

function respond<T>(value: T, latency = BASE_LATENCY): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), latency + Math.random() * 140))
}

function fail(message: string, latency = BASE_LATENCY): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new ApiError(message)), latency))
}

export class ApiError extends Error {
  constructor(public readonly code: string) {
    super(code)
    this.name = 'ApiError'
  }
}

// ───────────────────────────── reads ─────────────────────────────

export interface DownlineFilter {
  side?: Side
  status?: DownlineMember['status']
  query?: string
  directOnly?: boolean
  /** Paid = kit bought (has a confirm date); Unpaid = registered, not bought yet. */
  payment?: 'paid' | 'unpaid'
}

export const api = {
  getMember: (): Promise<Member> => respond(db.member),
  getDashboard: (): Promise<Dashboard> => respond(db.dashboard),
  getTeamSummary: (): Promise<TeamSummary> => respond(db.team),
  getTeamTree: (): Promise<TeamNode> => respond(db.tree),

  getDownline: (filter: DownlineFilter = {}): Promise<DownlineMember[]> => {
    const q = filter.query?.trim().toLowerCase()
    const list = db.downline.filter(
      (m) =>
        (!filter.side || m.side === filter.side) &&
        (!filter.status || m.status === filter.status) &&
        (!filter.directOnly || m.isDirect) &&
        (!filter.payment || (filter.payment === 'paid') === (m.confirmedAt !== undefined)) &&
        (!q || m.name.toLowerCase().includes(q) || m.memberId.toLowerCase().includes(q) || m.city.toLowerCase().includes(q)),
    )
    return respond(list)
  },

  getDownlineMember: (id: string): Promise<DownlineMember | null> => respond(db.downline.find((m) => m.id === id || m.memberId === id) ?? null),


  getProducts: (): Promise<Product[]> => respond([...PRODUCTS]),
  getProduct: (id: string): Promise<Product | null> => respond(productById(id) ?? null),
  getOrders: (): Promise<Order[]> => respond(db.orders.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt))),
  getOrder: (id: string): Promise<Order | null> => respond(db.orders.find((o) => o.id === id) ?? null),
  getNotifications: (): Promise<AppNotification[]> => respond(db.notifications),
  getTickets: (): Promise<Ticket[]> => respond(db.tickets),
  getTicket: (id: string): Promise<Ticket | null> => respond(db.tickets.find((t) => t.id === id) ?? null),
  getFeed: (): Promise<FeedItem[]> => respond(db.feed),

  // ───────────────────────────── writes ─────────────────────────────

  placeOrder: (input: { lines: CartLine[]; paymentMethod: Order['paymentMethod'] }): Promise<Order> => {
    const lines = input.lines
      .map((l) => {
        const p = productById(l.productId)
        return p && l.qty > 0 ? { productId: p.id, qty: Math.min(l.qty, 20), price: p.price, pv: p.pv, bv: p.bv } : null
      })
      .filter((l): l is NonNullable<typeof l> => l !== null)
    if (lines.length === 0) return fail('empty_cart')
    const total = lines.reduce((s, l) => s + l.price * l.qty, 0)
    const order: Order = {
      id: `ORD-${24400 + db.orders.length * 37}`,
      createdAt: new Date().toISOString(),
      lines,
      total,
      pv: lines.reduce((s, l) => s + l.pv * l.qty, 0),
      bv: lines.reduce((s, l) => s + l.bv * l.qty, 0),
      status: 'placed',
      paymentMethod: input.paymentMethod,
    }
    db = { ...db, orders: [order, ...db.orders] }
    return respond(order, 1000)
  },

  createTicket: (input: unknown): Promise<Ticket> => {
    const parsed = ticketSchema.safeParse(input)
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'invalid')
    const now = new Date().toISOString()
    const ticket: Ticket = {
      id: `TKT-${3100 + db.tickets.length}`,
      subject: parsed.data.subject,
      category: parsed.data.category,
      status: 'open',
      createdAt: now,
      updatedAt: now,
      messages: [{ from: 'me', body: parsed.data.body, at: now }],
    }
    db = { ...db, tickets: [ticket, ...db.tickets] }
    return respond(ticket, 700)
  },

  replyTicket: (id: string, body: string): Promise<Ticket> => {
    const text = body.trim()
    const existing = db.tickets.find((t) => t.id === id)
    if (!existing || text.length < 2) return fail('invalid')
    const now = new Date().toISOString()
    const updated: Ticket = { ...existing, updatedAt: now, messages: [...existing.messages, { from: 'me', body: text.slice(0, 1000), at: now }] }
    db = { ...db, tickets: db.tickets.map((t) => (t.id === id ? updated : t)) }
    return respond(updated, 400)
  },

  registerMember: (input: unknown): Promise<{ memberId: string; name: string; side: Side }> => {
    const parsed = newMemberSchema.safeParse(input)
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'invalid')
    const data: NewMemberInput = parsed.data
    const self = db.member.memberId
    const sponsorId = data.sponsorMemberId.toUpperCase()
    const sponsor = sponsorId === self ? null : db.downline.find((m) => m.memberId === sponsorId)
    if (sponsorId !== self && !sponsor) return fail('id_invalid')
    // Extreme Left/Right under a downline sponsor still lands in that sponsor's leg of your team.
    const leg: Side = sponsor ? sponsor.side : data.side
    const memberId = `SI${8_200_000 + db.downline.length * 13}`
    const name = `${data.firstName} ${data.lastName}`.toUpperCase()
    const member: DownlineMember = {
      id: `d_new_${Date.now()}`,
      memberId,
      name,
      side: leg,
      level: extremeDepth(db.tree, leg) + 1,
      status: 'pending',
      rank: 'starter',
      city: data.city,
      joinedAt: new Date().toISOString(),
      // Registration is on the free PACKAGE 1; a joining kit (0.5 / 1 / 2 PV) is bought as an upgrade.
      packageId: BASE_PACKAGE_ID,
      currentPackageId: BASE_PACKAGE_ID,
      pv: 0,
      sponsorMemberId: sponsorId,
      isDirect: sponsorId === self,
      avatarHue: (db.downline.length * 47) % 360,
      phoneMasked: `+91 ••••• •${data.phone.slice(-4)}`,
    }
    const notification: AppNotification = {
      id: `nt_${Date.now()}`,
      kind: 'team',
      key: 'new_join',
      params: { name, side: leg },
      createdAt: new Date().toISOString(),
      read: false,
      href: '/app/team',
    }
    db = {
      ...db,
      downline: [member, ...db.downline],
      notifications: [notification, ...db.notifications],
      team: {
        ...db.team,
        total: db.team.total + 1,
        pending: db.team.pending + 1,
        directs: db.team.directs + (member.isDirect ? 1 : 0),
        newThisWeek: db.team.newThisWeek + 1,
        [leg]: { ...db.team[leg], count: db.team[leg].count + 1 },
        joinsByDay: [...db.team.joinsByDay.slice(0, -1), (db.team.joinsByDay.at(-1) ?? 0) + 1],
      },
    }
    return respond({ memberId, name, side: leg }, 1200)
  },

  markNotificationsRead: (): Promise<void> => {
    db = { ...db, notifications: db.notifications.map((n) => (n.read ? n : { ...n, read: true })) }
    return respond(undefined, 120)
  },

  updateNominee: (input: unknown): Promise<Member> => {
    const parsed = nomineeSchema.safeParse(input)
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'invalid')
    db = { ...db, member: { ...db.member, nominee: parsed.data } }
    return respond(db.member, 600)
  },

  /** Demo sign-in. Accepts the demo member only; nothing leaves the browser. */
  signIn: (input: { memberId: string; otp: string }): Promise<{ memberId: string }> => {
    const id = input.memberId.trim().toUpperCase()
    if (input.otp !== DEMO_OTP) return fail('bad_otp', 600)
    if (id !== db.member.memberId && id.replace(/\D/g, '') !== db.member.phone.replace(/\D/g, '').slice(-10)) {
      return fail('unknown_member', 600)
    }
    return respond({ memberId: db.member.memberId }, 700)
  },

  /** Website members keep their user.shreeniwas.com Member ID + password; the real backend checks the same credential store. */
  signInWithPassword: (input: { memberId: string; password: string }): Promise<{ memberId: string }> => {
    const id = input.memberId.trim().toUpperCase()
    if (id !== db.member.memberId) return fail('unknown_member', 600)
    if (input.password !== memberPassword) return fail('bad_password', 600)
    return respond({ memberId: db.member.memberId }, 700)
  },

  /** Lookup used by "Join member" to confirm the sponsor/placement ID before submit. */
  lookupMember: (memberId: string): Promise<{ memberId: string; name: string } | null> => {
    const id = memberId.trim().toUpperCase()
    if (id === db.member.memberId) return respond({ memberId: id, name: `${db.member.firstName} ${db.member.lastName}` }, 300)
    const hit = db.downline.find((m) => m.memberId === id)
    return respond(hit ? { memberId: hit.memberId, name: hit.name } : null, 300)
  },

  resetDemo: (): Promise<void> => {
    db = createSeed()
    memberPassword = SAMPLE_PASSWORD
    return respond(undefined, 50)
  },

  // ───────────── My Commission (portal reports, derived from income credits + team PV) ─────────────
  getCommissionLedger: (): Promise<Payout[]> => respond(commissionReport().payouts),
  getPayout: (id: string): Promise<Payout | null> => respond(commissionReport().payouts.find((p) => p.id === id) ?? null),
  getTdsDetails: (): Promise<TdsRow[]> => respond(tdsRows(commissionReport().payouts)),
  getMatchingIncome: (): Promise<PvDay[]> => respond(commissionReport().pvDays.filter((d) => d.flow.matched > 0)),
  getCarryForward: (): Promise<PvDay[]> => respond(commissionReport().pvDays),
  getSchemes: (): Promise<SchemeReport> => respond(schemeReport()),
  /** Not in use yet: per the company, no member has qualified for a fund bonus. */
  getFundQualification: (): Promise<FundRow[]> => respond([]),

  // ───────────── My Account › Invoices + Change Password ─────────────
  /** Shipped and delivered orders carry a GST invoice; placed orders get one when packed. */
  getInvoices: (): Promise<Invoice[]> =>
    respond(db.orders.flatMap((o) => (o.invoice ? [invoiceOf(o)] : [])).sort((a, b) => b.date.localeCompare(a.date))),
  getInvoice: (orderId: string): Promise<Invoice | null> => {
    const order = db.orders.find((o) => o.id === orderId)
    return respond(order?.invoice ? invoiceOf(order) : null)
  },
  changePassword: (input: unknown): Promise<void> => {
    const parsed = changePasswordSchema.safeParse(input)
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'invalid', 500)
    if (parsed.data.oldPassword !== memberPassword) return fail('wrong_old', 700)
    memberPassword = parsed.data.newPassword
    return respond(undefined, 800)
  },
}

function commissionReport() {
  return buildCommission(db.transactions, db.team)
}

export const DEMO_OTP = '246810'
/** Test password for the sample member only (prefilled on the login screen). */
export const SAMPLE_PASSWORD = 'shree@2026'
/** The member's current password, in memory only; Change Password replaces it until reload. */
let memberPassword: string = SAMPLE_PASSWORD

// ───────────────────────────── schemas (trust boundary) ─────────────────────────────

const TICKET_CATEGORIES = ['payout', 'kyc', 'order', 'account', 'other'] as const satisfies readonly TicketCategory[]

export const ticketSchema = z.object({
  category: z.enum(TICKET_CATEGORIES),
  subject: z.string().trim().min(4, 'subject_short').max(80, 'subject_long'),
  body: z.string().trim().min(10, 'body_short').max(1000, 'body_long'),
})

/** Levels down the outermost chain of one leg (Extreme Left = always left), in the known tree. */
function extremeDepth(root: TeamNode, side: Side): number {
  let depth = 0
  let node = root[side]
  while (node) {
    depth += 1
    node = node[side]
  }
  return depth
}

export const PASSWORD_MIN = 8

export const TITLES = ['mr', 'mrs', 'ms', 'dr'] as const
export const GENDERS = ['male', 'female', 'transgender'] as const
export const RELATIONS = ['spouse', 'son', 'daughter', 'father', 'mother', 'brother', 'sister'] as const
/** Direct sellers must be adults. */
export const MIN_JOIN_AGE = 18

const NAME_RE = /^[\p{L} .'-]+$/u

function isRealDate(iso: string): boolean {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y!, m! - 1, d!)
  return date.getFullYear() === y && date.getMonth() === m! - 1 && date.getDate() === d && date.getTime() <= Date.now()
}

function ageInYears(iso: string, now = new Date()): number {
  const [y, m, d] = iso.split('-').map(Number)
  const had = now.getMonth() + 1 > m! || (now.getMonth() + 1 === m && now.getDate() >= d!)
  return now.getFullYear() - y! - (had ? 0 : 1)
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date_invalid').refine(isRealDate, 'date_invalid')

/**
 * Portal › Sign Up › REGISTER, field by field. Position is the portal's Extreme Left /
 * Extreme Right: the new member goes to the far end of that leg under the sponsor.
 * Single-field rules live here; cross-field rules are in `newMemberSchema`.
 */
export const newMemberFields = z.object({
  sponsorMemberId: z.string().trim().regex(/^SI\d{7}$/i, 'id_invalid'),
  side: z.enum(['left', 'right'], 'required'),
  title: z.enum(TITLES, 'required'),
  gender: z.enum(GENDERS, 'required'),
  firstName: z.string().trim().min(2, 'name_short').max(40).regex(NAME_RE, 'name_invalid'),
  lastName: z.string().trim().min(1, 'name_short').max(40).regex(NAME_RE, 'name_invalid'),
  dob: isoDate.refine((v) => ageInYears(v) >= MIN_JOIN_AGE, 'under_age'),
  email: z.union([z.literal(''), z.email('email_invalid').max(80, 'email_invalid')]),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, 'phone_invalid'),
  address: z.string().trim().min(5, 'address_short').max(200, 'too_long_text'),
  landmark: z.string().trim().min(2, 'landmark_short').max(120, 'too_long_text'),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'pincode_invalid'),
  country: z.literal('IN', 'required'),
  state: z.string().refine((code) => stateByCode(code) !== undefined, 'required'),
  city: z.string().min(1, 'required'),
  nomineeName: z.union([z.literal(''), z.string().trim().min(2, 'name_short').max(60).regex(NAME_RE, 'name_invalid')]),
  nomineeDob: z.union([z.literal(''), isoDate]),
  nomineeRelation: z.union([z.literal(''), z.enum(RELATIONS)]),
  password: z.string().min(PASSWORD_MIN, 'too_short').max(64, 'too_long'),
  confirmPassword: z.string().min(1, 'required'),
  acceptPrivacy: z.literal(true, 'privacy_required'),
})

export const newMemberSchema = newMemberFields.superRefine((v, ctx) => {
  if (!stateByCode(v.state)?.cities.includes(v.city)) ctx.addIssue({ code: 'custom', path: ['city'], message: 'required' })
  if (v.confirmPassword !== v.password) ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'mismatch' })
  if (v.nomineeName && !v.nomineeRelation) ctx.addIssue({ code: 'custom', path: ['nomineeRelation'], message: 'relation_required' })
})

export const nomineeSchema = z.object({
  name: z.string().trim().min(2, 'name_short').max(60).regex(NAME_RE, 'name_invalid'),
  relation: z.enum(RELATIONS),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'invalid'),
})

// ───────────────────────────── invoices + password ─────────────────────────────

/** HSN 3811: additives for mineral oils (fuel additives), GST 18%. */
const FUEL_ADDITIVE_HSN = '3811'

function invoiceOf(order: Order): Invoice {
  const m = db.member
  return {
    number: order.invoice?.number ?? '',
    date: order.invoice?.date ?? order.createdAt,
    orderId: order.id,
    orderDate: order.createdAt,
    status: order.status,
    paymentMethod: order.paymentMethod,
    billTo: { name: `${m.firstName} ${m.lastName}`, memberId: m.memberId, phone: m.phone, address: m.address },
    lines: order.lines.map((l) => ({
      productId: l.productId,
      name: productById(l.productId)?.name ?? l.productId,
      hsn: FUEL_ADDITIVE_HSN,
      qty: l.qty,
      rate: l.price,
      amount: l.price * l.qty,
      bv: l.bv * l.qty,
    })),
    total: order.total,
    bv: order.bv,
  }
}

/** Portal › My Account › Change Password. Error messages are codes for `account:password.errors.*`. */
export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, 'old_required'),
    newPassword: z.string().min(PASSWORD_MIN, 'too_short').max(64, 'too_long'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { message: 'mismatch', path: ['confirmPassword'] })
  .refine((v) => v.newPassword !== v.oldPassword, { message: 'same_as_old', path: ['newPassword'] })
