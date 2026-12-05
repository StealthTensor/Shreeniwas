import { Sprout } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'

function Row({ label, value, strong, positive }: { label: ReactNode; value: ReactNode; strong?: boolean; positive?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={cn(strong ? 'text-[15px] font-semibold text-zinc-900 dark:text-zinc-50' : 'text-sm text-zinc-500 dark:text-zinc-400')}>{label}</dt>
      <dd
        className={cn(
          'text-right tabular-nums',
          strong ? 'text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50' : 'text-sm font-medium text-zinc-900 dark:text-zinc-100',
          positive && 'text-emerald-600 dark:text-emerald-400',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

interface SummaryCardProps {
  mrpTotal: number
  total: number
  bv: number
  /** Label for the BV row: "you'll earn" before ordering, "earned" after. */
  bvLabel: string
  totalLabel?: string
  title?: string
  className?: string
}

/** Price breakdown: MRP, discount (emerald, money kept), free delivery, total, BV. */
export function SummaryCard({ mrpTotal, total, bv, bvLabel, totalLabel, title, className }: SummaryCardProps) {
  const { t } = useTranslation('shop')
  const savings = Math.max(0, mrpTotal - total)
  return (
    <Card pad="none" className={cn('overflow-hidden', className)}>
      <div className="p-4">
        <h2 className="mb-3.5 text-[15px] font-semibold tracking-tight">{title ?? t('summary.title')}</h2>
        <dl className="space-y-2.5">
          <Row label={t('summary.mrp')} value={formatINR(mrpTotal)} />
          {savings > 0 && <Row label={t('summary.discount')} value={`−${formatINR(savings)}`} positive />}
          <Row label={t('summary.delivery')} value={t('summary.free')} positive />
          <div className="border-t border-dashed border-zinc-200 pt-3 dark:border-zinc-800">
            <Row label={totalLabel ?? t('summary.total')} value={formatINR(total)} strong />
          </div>
        </dl>
        {savings > 0 && <p className="mt-2 text-right text-[13px] font-medium text-emerald-600 tabular-nums dark:text-emerald-400">{t('summary.savings', { amount: formatINR(savings) })}</p>}
      </div>
      <div className="flex items-center gap-3 border-t border-zinc-100 bg-zinc-50/70 px-4 py-3 dark:border-zinc-900 dark:bg-zinc-900/30">
        <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-forest-50 text-forest-700 dark:bg-sprout/10 dark:text-sprout">
          <Sprout className="size-4" strokeWidth={1.75} />
        </span>
        <span className="indic-relax min-w-0 flex-1 text-sm text-zinc-600 dark:text-zinc-400">{bvLabel}</span>
        <span className="text-[15px] font-semibold text-zinc-900 tabular-nums dark:text-zinc-50">{t('units.bv', { value: formatNumber(bv) })}</span>
      </div>
    </Card>
  )
}
