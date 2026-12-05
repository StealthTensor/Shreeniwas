import { BadgePercent, BookText, GitMerge, Landmark, Palmtree, Redo2, type LucideIcon } from 'lucide-react'

/** Portal › My Commission submenu: same six pages, same order, same names. */
export interface ReportLink {
  key: 'ledger' | 'tds' | 'offers' | 'matching' | 'funds' | 'carry'
  to: string
  icon: LucideIcon
}

export const COMMISSION_BACK = '/app/commission'

export const REPORTS: readonly ReportLink[] = [
  { key: 'ledger', to: '/app/commission/ledger', icon: BookText },
  { key: 'tds', to: '/app/commission/tds', icon: BadgePercent },
  { key: 'offers', to: '/app/commission/offers', icon: Palmtree },
  { key: 'matching', to: '/app/commission/matching', icon: GitMerge },
  { key: 'funds', to: '/app/commission/funds', icon: Landmark },
  { key: 'carry', to: '/app/commission/carry-forward', icon: Redo2 },
]
