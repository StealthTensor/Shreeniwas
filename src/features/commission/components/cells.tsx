import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Portal table column as a label-over-value cell, for phone cards. */
export function Cell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn('min-w-0', className)}>
      <dt className="indic-relax text-xs leading-snug text-zinc-500">{label}</dt>
      <dd className="mt-0.5 truncate text-[14px] font-medium text-zinc-900 tabular-nums">{children}</dd>
    </div>
  )
}

/** Hairline card in the portal's leaf green. */
export function ReportCard({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn('overflow-hidden rounded-3xl border border-forest-100 bg-white', className)}>{children}</section>
}

/** Green header band, like the portal's table headers. */
export function BandHeader({ title, trailing }: { title: ReactNode; trailing?: ReactNode }) {
  return (
    <header className="flex items-center justify-between gap-3 bg-brand px-4 py-2.5 text-white">
      <h2 className="indic-relax min-w-0 text-[14px] leading-snug font-semibold tracking-tight">{title}</h2>
      {trailing && <span className="shrink-0 text-xs text-white/85 tabular-nums">{trailing}</span>}
    </header>
  )
}

interface TotalRow {
  key: string
  label: string
  value: ReactNode
  strong?: boolean
}

/** "Totals (₹)" block: the portal's last table row, as a receipt. */
export function TotalsCard({ title, rows, note }: { title: string; rows: readonly TotalRow[]; note?: string }) {
  return (
    <ReportCard>
      <BandHeader title={title} />
      <dl className="divide-y divide-forest-100/70 px-4">
        {rows.map((r) => (
          <div key={r.key} className="flex items-baseline justify-between gap-3 py-2.5">
            <dt className={cn('indic-relax text-[14px]', r.strong ? 'font-semibold text-zinc-900' : 'text-zinc-600')}>{r.label}</dt>
            <dd className={cn('shrink-0 tabular-nums', r.strong ? 'text-[16px] font-semibold text-forest-800' : 'text-[14px] font-medium text-zinc-900')}>{r.value}</dd>
          </div>
        ))}
      </dl>
      {note && <p className="indic-relax border-t border-forest-100 bg-forest-50/60 px-4 py-2.5 text-xs leading-relaxed text-zinc-600">{note}</p>}
    </ReportCard>
  )
}
