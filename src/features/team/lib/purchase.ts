import type { Tone } from '@/components/ui/badge'
import type { DownlineMember, LegStats } from '@/types/domain'

export type Payment = 'paid' | 'unpaid'
export const PAYMENTS: readonly Payment[] = ['paid', 'unpaid']

/** Portal "Status": Paid once the joining kit is bought (it has a Confirm Date), Unpaid before. */
export function paymentOf(m: Pick<DownlineMember, 'confirmedAt'>): Payment {
  return m.confirmedAt ? 'paid' : 'unpaid'
}

export const PAYMENT_TONE: Record<Payment, Tone> = { paid: 'positive', unpaid: 'warning' }
export const PAYMENT_DOT: Record<Payment, string> = { paid: 'bg-emerald-500', unpaid: 'bg-amber-500' }

export function isPayment(v: string | null): v is Payment {
  return v === 'paid' || v === 'unpaid'
}

/** Both legs added up, for the "Total" column next to Left / Right. */
export function legTotals(left: LegStats, right: LegStats): { count: number; confirmed: number; unpaid: number } {
  const count = left.count + right.count
  const confirmed = left.confirmed + right.confirmed
  return { count, confirmed, unpaid: count - confirmed }
}

export interface GenerationRow {
  level: number
  total: number
  confirmed: number
  members: DownlineMember[]
}

/**
 * Generation level = steps up the sponsor line to the member (directs are level 1). This is the
 * portal's "Generation Downline", unlike the binary "Level" on My Downline, which counts
 * placement depth. Members whose sponsor chain leaves the team are skipped.
 */
export function generationRows(list: readonly DownlineMember[], selfId: string): GenerationRow[] {
  const byId = new Map(list.map((m) => [m.memberId, m]))
  const levels = new Map<string, number>()
  const levelOf = (m: DownlineMember, depth = 0): number => {
    const known = levels.get(m.memberId)
    if (known !== undefined) return known
    if (m.sponsorMemberId === selfId) return 1
    const sponsor = byId.get(m.sponsorMemberId)
    // Depth guard: a malformed (cyclic) sponsor chain can't hang the page.
    if (!sponsor || depth > list.length) return 0
    const level = levelOf(sponsor, depth + 1)
    return level === 0 ? 0 : level + 1
  }
  list.forEach((m) => levels.set(m.memberId, levelOf(m)))

  const groups = new Map<number, DownlineMember[]>()
  list.forEach((m) => {
    const level = levels.get(m.memberId) ?? 0
    if (level > 0) groups.set(level, [...(groups.get(level) ?? []), m])
  })
  return [...groups.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([level, members]) => ({ level, total: members.length, confirmed: members.filter((m) => m.confirmedAt).length, members }))
}
