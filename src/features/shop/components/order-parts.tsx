import { Check, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { CardLink } from '@/components/ui/card'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'
import type { Order, OrderStatus, Product } from '@/types/domain'
import { STATUS_TONE, estimatedDelivery, isActive, type TimelineStep } from '../lib'
import { ProductArt } from './product-art'

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useTranslation('shop')
  return (
    <Badge tone={STATUS_TONE[status]} dot>
      {t(`status.${status}`)}
    </Badge>
  )
}

const THUMBS = 3

/** Overlapping product thumbs with a "+N" chip when the order has more lines. */
export function OrderThumbs({ order, byId }: { order: Order; byId: ReadonlyMap<string, Product> }) {
  const shown = order.lines.slice(0, THUMBS)
  const extra = order.lines.length - shown.length
  return (
    <div className="flex items-center -space-x-2.5">
      {shown.map((l) => {
        const p = byId.get(l.productId)
        return p ? (
          <ProductArt key={l.productId} product={p} detail="simple" className="size-11 rounded-xl ring-2 ring-white dark:ring-zinc-950" />
        ) : (
          <span key={l.productId} className="size-11 rounded-xl bg-zinc-100 ring-2 ring-white dark:bg-zinc-900 dark:ring-zinc-950" />
        )
      })}
      {extra > 0 && (
        <span className="flex size-11 items-center justify-center rounded-xl bg-zinc-100 text-xs font-semibold text-zinc-600 tabular-nums ring-2 ring-white dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-950">
          +{extra}
        </span>
      )}
    </div>
  )
}

export function OrderCard({ order, byId }: { order: Order; byId: ReadonlyMap<string, Product> }) {
  const { t } = useTranslation('shop')
  const f = useLocaleFormat()
  const items = order.lines.reduce((s, l) => s + l.qty, 0)
  const showEta = isActive(order) && order.status !== 'return_requested'
  return (
    <CardLink to={`/app/orders/${order.id}`} aria-label={t('orders.aria', { id: order.id, status: t(`status.${order.status}`) })}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[15px] font-medium tracking-tight text-zinc-900 dark:text-zinc-50">{order.id}</p>
          <p className="mt-0.5 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
            {f.date(order.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })}
            <span className="px-1">·</span>
            {t('orders.items', { count: items })}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <OrderThumbs order={order} byId={byId} />
        <div className="text-right">
          <p className="text-[17px] leading-tight font-semibold tracking-tight tabular-nums">{formatINR(order.total)}</p>
          <p className="mt-0.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">{t('units.bv', { value: formatNumber(order.bv) })}</p>
        </div>
      </div>
      {showEta && (
        <p className="mt-3.5 border-t border-zinc-100 pt-3 text-[13px] font-medium text-sky-700 dark:border-zinc-900 dark:text-sky-400">
          {t('order.arriving', { date: f.date(estimatedDelivery(order), { weekday: 'short', day: 'numeric', month: 'short' }) })}
        </p>
      )}
    </CardLink>
  )
}

/** Vertical status timeline. Ink for reached steps, emerald when it ends delivered, amber for a return. */
export function OrderTimeline({ steps }: { steps: readonly TimelineStep[] }) {
  const { t } = useTranslation('shop')
  const f = useLocaleFormat()
  return (
    <ol className="space-y-0">
      {steps.map((s, i) => {
        const reached = s.state !== 'upcoming'
        const nextReached = steps[i + 1] ? steps[i + 1]?.state !== 'upcoming' : false
        const isReturn = s.key === 'return_requested' || s.key === 'returned'
        const final = reached && (s.key === 'delivered' || s.key === 'returned') && i === steps.length - 1
        const dot = cn(
          'relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full',
          !reached && 'border-[1.5px] border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950',
          reached && !isReturn && !final && 'bg-forest-700 text-white dark:bg-zinc-100 dark:text-zinc-900',
          reached && final && !isReturn && 'bg-emerald-500 text-white',
          reached && isReturn && 'bg-amber-500 text-white',
          s.state === 'current' && 'ring-4 ring-zinc-900/10 dark:ring-white/15',
        )
        const when = s.at
          ? s.estimated
            ? t('order.expected', { date: f.date(s.at, { weekday: 'short', day: 'numeric', month: 'short' }) })
            : `${f.date(s.at, { day: 'numeric', month: 'short' })} · ${f.time(s.at)}`
          : t('order.pending')
        return (
          <li key={s.key} className="relative flex gap-3.5 pb-5 last:pb-0">
            {i < steps.length - 1 && (
              <span aria-hidden className={cn('absolute top-6 bottom-0 left-[11.5px] w-px', nextReached ? 'bg-forest-700 dark:bg-zinc-100' : 'bg-zinc-200 dark:bg-zinc-800')} />
            )}
            <span className={dot} aria-hidden>
              {reached && (isReturn ? <RotateCcw className="size-3" strokeWidth={2.5} /> : <Check className="size-3.5" strokeWidth={3} />)}
            </span>
            <div className="min-w-0 -mt-px">
              <p className={cn('text-[15px] leading-snug font-medium', reached ? 'text-zinc-900 dark:text-zinc-50' : 'text-zinc-400 dark:text-zinc-500')}>
                {t(`timeline.${s.key}`)}
                {s.state === 'current' && <span className="sr-only"> · {t('order.currentStep')}</span>}
              </p>
              <p className="mt-0.5 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">{when}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
