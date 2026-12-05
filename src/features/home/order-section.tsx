import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BarList } from '@/components/charts/bar-list'
import { Card } from '@/components/ui/card'
import { LoadError } from '@/components/ui/load-error'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/format'
import { useOrders } from '@/services/queries'
import { ORDER_BUCKETS, orderCounts, type Period } from './lib/sections'
import { PeriodTabs, SectionEmpty, SectionTitle } from './section-parts'

/** Portal › Dashboard › Order Section: the member's own orders by state. Counts only, no amounts. */
export function OrderSection() {
  const { t } = useTranslation('home')
  const [period, setPeriod] = useState<Period>('month')
  const { data: orders, isPending, isError, refetch } = useOrders()

  if (isError) return <LoadError onRetry={() => refetch()} />
  const counts = orders ? orderCounts(orders, period) : null
  const total = counts ? ORDER_BUCKETS.reduce((s, b) => s + counts[b], 0) : 0

  return (
    <Card pad="md" className="space-y-4" role="region" aria-labelledby="order-section-title">
      <SectionTitle
        id="order-section-title"
        title={t('sections.order.title')}
        period={period}
        trailing={
          <Link to="/app/orders" className="-mr-1 inline-flex shrink-0 items-center gap-0.5 rounded-lg px-1 py-0.5 text-sm text-zinc-500 hover:text-zinc-900">
            {t('sections.order.link')}
            <ChevronRight className="size-4" strokeWidth={1.75} />
          </Link>
        }
      />
      <PeriodTabs value={period} onChange={setPeriod} label={t('sections.periodLabel')} />

      {isPending || !counts ? (
        <Skeleton className="h-[136px] rounded-2xl" />
      ) : total === 0 ? (
        <SectionEmpty height={136}>{t('sections.order.empty')}</SectionEmpty>
      ) : (
        <div className="space-y-3">
          <p className="text-[13px] text-zinc-500">
            {t('sections.order.total')} <span className="ml-1 text-[15px] font-semibold text-zinc-900 tabular-nums">{formatNumber(total)}</span>
          </p>
          <BarList label={t('sections.order.chart')} rows={ORDER_BUCKETS.map((b) => ({ key: b, label: t(`sections.order.${b}`), value: counts[b] }))} />
        </div>
      )}
    </Card>
  )
}
