import type { Product, Rank, RankId } from '@/types/domain'

/** Rank ladder — matched PV is the lesser of left/right leg PV. */
export const RANKS: readonly Rank[] = [
  { id: 'starter', order: 0, matchedPV: 0, reward: { amount: 0, kind: 'cash' } },
  { id: 'bronze', order: 1, matchedPV: 5, reward: { amount: 1000, kind: 'cash' } },
  { id: 'silver', order: 2, matchedPV: 20, reward: { amount: 5000, kind: 'cash' } },
  { id: 'gold', order: 3, matchedPV: 75, reward: { amount: 15000, kind: 'gadget' } },
  { id: 'diamond', order: 4, matchedPV: 250, reward: { amount: 75000, kind: 'trip' } },
  { id: 'crown', order: 5, matchedPV: 1000, reward: { amount: 450000, kind: 'vehicle' } },
]

export function rankById(id: RankId): Rank {
  return RANKS.find((r) => r.id === id) ?? (RANKS[0] as Rank)
}

export function nextRank(id: RankId): Rank | null {
  const current = rankById(id)
  return RANKS.find((r) => r.order === current.order + 1) ?? null
}

/**
 * Repurchase range: the 13 Bio-Mileager packs on the store. Names are brand names (not translated);
 * copy lives in `shop:products.<id>` and `shop:family.<category>`. Repurchases earn BV only
 * (PV comes from joining and upgrade packages): BV ≈ 32 % of price, ₹3,500 → 1,125 BV.
 */
export const REPURCHASE_BV_RATE = 9 / 28
const repurchaseBv = (price: number) => Math.round(price * REPURCHASE_BV_RATE)

export const PRODUCTS: readonly Product[] = [
  {
    id: 'bm-e20',
    name: 'Bio-Mileager E-20 Petrol Additive 50 ml × 10',
    category: 'petrol',
    price: 3500,
    mrp: 4000,
    pv: 0,
    bv: repurchaseBv(3500),
    size: '50 ml × 10',
    tone: 'sprout',
    rating: 4.6,
    reviews: 1284,
    stock: 240,
    bestseller: true,
    certified: true,
  },
  {
    id: 'bm-enhancer',
    name: 'Bio-Mileager E-20 Petrol Additive 250 ml × 2',
    category: 'petrol',
    price: 3300,
    mrp: 3800,
    pv: 0,
    bv: repurchaseBv(3300),
    size: '250 ml × 2',
    tone: 'sprout',
    rating: 4.5,
    reviews: 862,
    stock: 120,
    certified: true,
  },
  {
    id: 'e20-250x4',
    name: 'Bio-Mileager E-20 Petrol Additive 250 ml × 4',
    category: 'petrol',
    price: 5500,
    mrp: 6300,
    pv: 0,
    bv: repurchaseBv(5500),
    size: '250 ml × 4',
    tone: 'sprout',
    rating: 4.5,
    reviews: 341,
    stock: 86,
    certified: true,
  },
  {
    id: 'e20-250x8',
    name: 'Bio-Mileager E-20 Petrol Additive 250 ml × 8',
    category: 'petrol',
    price: 11000,
    mrp: 12500,
    pv: 0,
    bv: repurchaseBv(11000),
    size: '250 ml × 8',
    tone: 'sprout',
    rating: 4.6,
    reviews: 128,
    stock: 34,
    certified: true,
  },
  {
    id: 'lube-4t',
    name: 'Bio-Mileager Advance Diesel Additive 100 ml × 5',
    category: 'diesel',
    price: 3500,
    mrp: 4000,
    pv: 0,
    bv: repurchaseBv(3500),
    size: '100 ml × 5',
    tone: 'sky',
    rating: 4.4,
    reviews: 538,
    stock: 310,
    certified: true,
  },
  {
    id: 'bm-diesel',
    name: 'Bio-Mileager Advance Diesel Additive 250 ml × 2',
    category: 'diesel',
    price: 3300,
    mrp: 3800,
    pv: 0,
    bv: repurchaseBv(3300),
    size: '250 ml × 2',
    tone: 'sky',
    rating: 4.4,
    reviews: 411,
    stock: 64,
    certified: true,
  },
  {
    id: 'diesel-250x4',
    name: 'Bio-Mileager Advance Diesel Additive 250 ml × 4',
    category: 'diesel',
    price: 5500,
    mrp: 6300,
    pv: 0,
    bv: repurchaseBv(5500),
    size: '250 ml × 4',
    tone: 'sky',
    rating: 4.3,
    reviews: 226,
    stock: 52,
    certified: true,
  },
  {
    id: 'diesel-250x8',
    name: 'Bio-Mileager Advance Diesel Additive 250 ml × 8',
    category: 'diesel',
    price: 11000,
    mrp: 12500,
    pv: 0,
    bv: repurchaseBv(11000),
    size: '250 ml × 8',
    tone: 'sky',
    rating: 4.5,
    reviews: 97,
    stock: 8,
    certified: true,
  },
  {
    id: 'coolant-ll',
    name: 'Bio-Mileager E-20 Petrol + Diesel 250 ml Duo',
    category: 'combo',
    price: 3300,
    mrp: 3800,
    pv: 0,
    bv: repurchaseBv(3300),
    size: '250 ml × 2',
    tone: 'amber',
    rating: 4.3,
    reviews: 197,
    stock: 140,
  },
  {
    id: 'duo-250-2x2',
    name: 'Bio-Mileager E-20 Petrol (2) + Diesel (2) 250 ml',
    category: 'combo',
    price: 5500,
    mrp: 6300,
    pv: 0,
    bv: repurchaseBv(5500),
    size: '250 ml × 4',
    tone: 'amber',
    rating: 4.4,
    reviews: 154,
    stock: 72,
  },
  {
    id: 'duo-4x4',
    name: 'Bio-Mileager E-20 Petrol (4) + Advance Diesel (4) 250 ml',
    category: 'combo',
    price: 11000,
    mrp: 12500,
    pv: 0,
    bv: repurchaseBv(11000),
    size: '250 ml × 8',
    tone: 'amber',
    rating: 4.5,
    reviews: 83,
    stock: 40,
  },
  {
    id: 'fs-cleaner',
    name: 'Bio-Mileager Petrol 50 ml + Diesel 100 ml Mix',
    category: 'combo',
    price: 6100,
    mrp: 6900,
    pv: 0,
    bv: repurchaseBv(6100),
    size: '15 bottles',
    tone: 'violet',
    rating: 4.4,
    reviews: 305,
    stock: 92,
  },
  {
    id: 'mix-family',
    name: 'Bio-Mileager Petrol + Diesel Family Pack',
    category: 'combo',
    price: 11400,
    mrp: 12900,
    pv: 0,
    bv: repurchaseBv(11400),
    size: '19 bottles',
    tone: 'violet',
    rating: 4.6,
    reviews: 142,
    stock: 6,
  },
]

export function productById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id)
}

/** Every member registers on this free package (₹0, 0 PV), then upgrades to a kit. */
export const BASE_PACKAGE_ID = 'package-1' as const

export const JOIN_PACKAGES = [
  { id: 'starter-kit', amount: 3700, pv: 0.5 },
  { id: 'business-kit', amount: 6400, pv: 1 },
  { id: 'pro-kit', amount: 13200, pv: 2 },
] as const

/**
 * Payout deductions, as fractions of gross. The portal's Commission Ledger shows a 10 % total
 * (₹450 gross → ₹45 deduction → ₹405 net). The 2 % TDS + 8 % admin split below is UNVERIFIED:
 * only the 10 % total is known. Confirm the split with the company before go-live.
 */
export const PAYOUT_TDS_RATE = 0.02
export const PAYOUT_ADMIN_RATE = 0.08

export const PAYOUT = {
  /** TDS on commission (Sec 194H) and admin charge, as fractions of gross. */
  tdsRate: PAYOUT_TDS_RATE,
  adminRate: PAYOUT_ADMIN_RATE,
} as const

export interface PayoutBreakdown {
  gross: number
  tds: number
  admin: number
  net: number
}

/** Single source of truth for payout maths: TDS + admin are taken from gross. */
export function payoutDeductions(gross: number): PayoutBreakdown {
  const tds = Math.round(gross * PAYOUT.tdsRate)
  const admin = Math.round(gross * PAYOUT.adminRate)
  return { gross, tds, admin, net: gross - tds - admin }
}

/** Portal › My Commission › Schemes & Offers. Tiers need the PV on BOTH legs within the period. */
export const CURRENT_OFFER = {
  id: 'goa-tour',
  from: '2026-11-21',
  to: '2027-02-21',
  tiers: [
    { key: 'fresher', pv: 30 },
    { key: 'silver', pv: 60 },
    { key: 'gold', pv: 90 },
  ],
  /** Sample member's PV inside the target period. */
  progress: { left: 22, right: 18 },
} as const
