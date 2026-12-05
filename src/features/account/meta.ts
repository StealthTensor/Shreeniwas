import {
  BadgeCheck,
  Camera,
  CircleHelp,
  CreditCard,
  Fingerprint,
  IndianRupee,
  Landmark,
  Package,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import type { Tone } from '@/components/ui/badge'
import type { KycDocument, KycStatus, Member, Nominee, TicketCategory, TicketStatus } from '@/types/domain'

/** Shown in the Account footer. Mirrors package.json; bump together. */
export const APP_VERSION = '0.1.0'

export const TICKET_CATEGORIES = ['payout', 'kyc', 'order', 'account', 'other'] as const satisfies readonly TicketCategory[]

export function isTicketCategory(value: unknown): value is TicketCategory {
  return TICKET_CATEGORIES.some((c) => c === value)
}

export const CATEGORY_ICON: Record<TicketCategory, LucideIcon> = {
  payout: IndianRupee,
  kyc: BadgeCheck,
  order: Package,
  account: UserRound,
  other: CircleHelp,
}

/** Open = info, being worked on = attention, resolved = quiet. */
export const TICKET_STATUS_TONE: Record<TicketStatus, Tone> = {
  open: 'info',
  in_progress: 'warning',
  resolved: 'neutral',
}

export const KYC_TONE: Record<KycStatus, Tone> = {
  verified: 'positive',
  pending: 'warning',
  rejected: 'negative',
  not_submitted: 'neutral',
}

export const DOC_ICON: Record<KycDocument['kind'], LucideIcon> = {
  pan: CreditCard,
  aadhaar: Fingerprint,
  bank_proof: Landmark,
  photo: Camera,
}

export const RELATIONS = ['spouse', 'son', 'daughter', 'father', 'mother', 'brother', 'sister'] as const satisfies readonly Nominee['relation'][]

/** Demo-only payload for the member QR. Clearly not a live credential. */
export function passPayload(member: Pick<Member, 'memberId' | 'rank'>): string {
  return `SHREENIWAS-DEMO-PASS:${member.memberId}:${member.rank}`
}

export function fullName(member: Pick<Member, 'firstName' | 'lastName'>): string {
  return `${member.firstName} ${member.lastName}`
}

/** Whole years between an ISO date and now. */
export function ageFrom(iso: string, now: Date = new Date()): number {
  const d = new Date(iso)
  const years = now.getFullYear() - d.getFullYear()
  const beforeBirthday = now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())
  return beforeBirthday ? years - 1 : years
}
