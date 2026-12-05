/**
 * Domain model for the member app. Mirrors what the current portal exposes
 * (member, binary team, commissions, orders, KYC, nominee, tickets),
 * so a real backend can replace the mock layer without touching screens.
 */

export type Side = 'left' | 'right'
export type MemberStatus = 'active' | 'inactive' | 'pending'
export type KycStatus = 'verified' | 'pending' | 'rejected' | 'not_submitted'
export type RankId = 'starter' | 'bronze' | 'silver' | 'gold' | 'diamond' | 'crown'
export type Period = '7d' | '30d' | '90d' | '1y'
export type Metric = 'count' | 'pv' | 'bv'

export interface Address {
  line1: string
  landmark: string
  city: string
  state: string
  pincode: string
  country: string
}

export interface BankAccount {
  bankName: string
  holder: string
  accountLast4: string
  ifsc: string
  verified: boolean
}

export interface Nominee {
  name: string
  relation: 'spouse' | 'son' | 'daughter' | 'father' | 'mother' | 'brother' | 'sister'
  dob: string
}

export interface KycDocument {
  kind: 'pan' | 'aadhaar' | 'bank_proof' | 'photo'
  status: KycStatus
  maskedNumber?: string
  updatedAt?: string
}

export interface Member {
  id: string
  memberId: string
  firstName: string
  lastName: string
  phone: string
  email?: string
  gender: 'male' | 'female' | 'other'
  dob: string
  joinedAt: string
  activatedAt: string
  status: MemberStatus
  rank: RankId
  kyc: KycStatus
  kycDocuments: KycDocument[]
  sponsor: { memberId: string; name: string }
  placement: { parentMemberId: string; side: Side }
  package: { name: string; amount: number }
  address: Address
  bank: BankAccount
  nominee: Nominee
  avatarHue: number
  /** Portal › Member Info photo (path or URL). Unset = initials. */
  photoUrl?: string
}

export interface Rank {
  id: RankId
  order: number
  /** Matched PV (lesser leg) needed to reach this rank. */
  matchedPV: number
  reward: { amount: number; kind: 'cash' | 'gadget' | 'trip' | 'vehicle' }
}

export interface TeamNode {
  id: string
  memberId: string
  name: string
  side: Side
  status: MemberStatus
  joinedAt: string
  rank: RankId
  city: string
  pv: number
  bv: number
  downlineCount: number
  avatarHue: number
  left: TeamNode | null
  right: TeamNode | null
}

export interface LegStats {
  count: number
  active: number
  /** Paid members — the portal's "Confirm Left/Right Count". */
  confirmed: number
  pv: number
  bv: number
  carryForwardPV: number
}

export interface TeamSummary {
  total: number
  active: number
  pending: number
  directs: number
  newThisWeek: number
  left: LegStats
  right: LegStats
  /** Joins per day, oldest → newest, last 14 days. */
  joinsByDay: number[]
}

/** `package-1` = the free package every member registers on; the kits are `JOIN_PACKAGES` in data/catalog.ts. */
export type PackageId = 'package-1' | 'starter-kit' | 'business-kit' | 'pro-kit'

export interface DownlineMember {
  id: string
  memberId: string
  name: string
  side: Side
  /** Binary depth below the member (portal "Level"). */
  level: number
  status: MemberStatus
  rank: RankId
  city: string
  /** Date of joining (portal "DOJ"). */
  joinedAt: string
  /** Portal "Confirm Date": when the joining kit was paid for. Unset = Unpaid. */
  confirmedAt?: string
  /** Portal "Joining Package". */
  packageId: PackageId
  /** Portal "Current Package" — differs from the joining package after an upgrade. */
  currentPackageId: PackageId
  pv: number
  sponsorMemberId: string
  isDirect: boolean
  avatarHue: number
  phoneMasked: string
}

export type IncomeType = 'binary' | 'matching' | 'level' | 'repurchase' | 'reward'

/** Only income is recorded: there is no e-wallet, so no withdrawals, top-ups or transfers. */
export type TxType = IncomeType

export type TxStatus = 'completed' | 'processing' | 'pending' | 'failed'

export interface Transaction {
  id: string
  type: TxType
  direction: 'credit' | 'debit'
  /** Net amount credited (income) — paid to the member's bank with the daily payout. */
  amount: number
  status: TxStatus
  createdAt: string
  reference: string
  counterparty?: { name: string; memberId: string }
  /** Payout deductions — present on income + withdrawals. */
  breakdown?: { gross: number; tds: number; admin: number; net: number }
  orderId?: string
}

export interface IncomePoint {
  date: string
  amount: number
}

export interface Dashboard {
  incomeThisMonth: number
  incomeLastMonth: number
  totalEarned: number
  /** Net of today's business: paid straight to the member's bank on `nextPayoutDate` (daily payout). */
  pendingPayout: number
  nextPayoutDate: string
  series: Record<Period, IncomePoint[]>
  previousSeries: Record<Period, IncomePoint[]>
  breakdown: { type: IncomeType; amount: number }[]
  /** Net income per type since joining ("My Commission" on the Dashboard). */
  lifetime: { type: IncomeType; amount: number }[]
  rankProgress: {
    current: RankId
    next: RankId
    leftPV: number
    rightPV: number
    matchedPV: number
    targetPV: number
  }
}

export type ProductCategory = 'petrol' | 'diesel' | 'combo'

export interface Product {
  id: string
  name: string
  category: ProductCategory
  price: number
  mrp: number
  pv: number
  bv: number
  size: string
  /** Visual tone for the generated product art. */
  tone: 'sprout' | 'amber' | 'sky' | 'rose' | 'zinc' | 'violet'
  rating: number
  reviews: number
  stock: number
  bestseller?: boolean
  certified?: boolean
}

export interface CartLine {
  productId: string
  qty: number
}

export type OrderStatus = 'placed' | 'packed' | 'shipped' | 'delivered' | 'return_requested' | 'returned'

export interface Order {
  id: string
  createdAt: string
  lines: { productId: string; qty: number; price: number; pv: number; bv: number }[]
  total: number
  /** Repurchase packs carry PV 0 on the portal; they earn BV. */
  pv: number
  bv: number
  status: OrderStatus
  paymentMethod: 'upi'
  deliveredAt?: string
  /** Raised when the order is packed; placed orders have none yet. */
  invoice?: { number: string; date: string }
}

/** Portal › My Account › Invoices. Prices are GST-inclusive; tax is split out on the document. */
export interface InvoiceLine {
  productId: string
  name: string
  hsn: string
  qty: number
  /** Unit price, GST included. */
  rate: number
  amount: number
  bv: number
}

export interface Invoice {
  number: string
  date: string
  orderId: string
  orderDate: string
  status: OrderStatus
  paymentMethod: Order['paymentMethod']
  billTo: { name: string; memberId: string; phone: string; address: Address }
  lines: InvoiceLine[]
  total: number
  bv: number
}

/** Mirrors the portal's member notifications (payout generated, profile updated, order shipped/delivered, package upgradation, registration) plus new joins from Sign Up. */
export type NotificationKind = 'payout' | 'account' | 'order' | 'upgrade' | 'welcome' | 'team'

/** Copy lives in i18n (`notifications:items.<key>`) so it translates with the app. */
export interface AppNotification {
  id: string
  kind: NotificationKind
  key: string
  params?: Record<string, string | number>
  createdAt: string
  read: boolean
  href?: string
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved'
export type TicketCategory = 'payout' | 'kyc' | 'order' | 'account' | 'other'

export interface TicketMessage {
  from: 'me' | 'support'
  body: string
  at: string
}

export interface Ticket {
  id: string
  subject: string
  category: TicketCategory
  status: TicketStatus
  createdAt: string
  updatedAt: string
  messages: TicketMessage[]
}

/** Announcements / events. Copy keyed into i18n (`common:feed.<key>`). */
export interface FeedItem {
  id: string
  kind: 'news' | 'event'
  key: string
  date: string
  city?: string
  tone: 'sprout' | 'amber' | 'sky' | 'rose' | 'violet'
}

/** Portal › Sign Up › REGISTER (validated by `newMemberSchema`). */
export interface NewMemberInput {
  sponsorMemberId: string
  /** Position: Extreme Left / Extreme Right. */
  side: Side
  title: 'mr' | 'mrs' | 'ms' | 'dr'
  gender: 'male' | 'female' | 'transgender'
  firstName: string
  lastName: string
  /** YYYY-MM-DD */
  dob: string
  email: string
  phone: string
  address: string
  landmark: string
  pincode: string
  country: 'IN'
  state: string
  city: string
  nomineeName: string
  nomineeDob: string
  nomineeRelation: '' | 'spouse' | 'son' | 'daughter' | 'father' | 'mother' | 'brother' | 'sister'
  password: string
  confirmPassword: string
  acceptPrivacy: true
}
