import { ChevronRight, FileClock, LifeBuoy, PackageCheck, PackageSearch, QrCode, ReceiptText, RotateCcw, Truck, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { type Tone } from '@/components/ui/badge'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card, CardLink } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconTile } from '@/components/ui/icon-tile'
import { SectionHeader } from '@/components/ui/section'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { formatINR } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useMember, useOrder, useProducts } from '@/services/queries'
import { useCart } from '@/state/cart'
import type { Order, OrderStatus, Product } from '@/types/domain'
import { LoadError } from './components/bits'
import { AddressCard } from './components/checkout-parts'
import { OrderTimeline, StatusBadge } from './components/order-parts'
import { ProductArt } from './components/product-art'
import { SummaryCard } from './components/summary-card'
import { STATUS_TONE, estimatedDelivery, orderTimeline } from './lib'

const STATUS_ICON: Record<OrderStatus, LucideIcon> = {
  placed: PackageCheck,
  packed: PackageCheck,
  shipped: Truck,
  delivered: PackageCheck,
  return_requested: RotateCcw,
  returned: RotateCcw,
}

function StatusCard({ order }: { order: Order }) {
  const { t } = useTranslation('shop')
  const f = useLocaleFormat()
  const Icon = STATUS_ICON[order.status]
  const tone: Tone = STATUS_TONE[order.status]
  const long = { weekday: 'short', day: 'numeric', month: 'short' } as const
  const headline =
    order.status === 'delivered' && order.deliveredAt
      ? t('order.deliveredOn', { date: f.date(order.deliveredAt, long) })
      : order.status === 'return_requested' || order.status === 'returned'
        ? t(`order.note.${order.status}`)
        : t('order.arriving', { date: f.date(estimatedDelivery(order), long) })

  return (
    <Card pad="lg">
      <div className="flex items-center gap-3.5">
        <IconTile icon={<Icon />} tone={tone} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-xl leading-tight font-semibold tracking-tight">{t(`status.${order.status}`)}</p>
          <p className="indic-relax mt-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">{headline}</p>
        </div>
      </div>
      <div className="mt-5 border-t border-zinc-100 pt-5 dark:border-zinc-900">
        <OrderTimeline steps={orderTimeline(order)} />
      </div>
    </Card>
  )
}

function OrderItems({ order, byId }: { order: Order; byId: ReadonlyMap<string, Product> }) {
  const { t } = useTranslation('shop')
  return (
    <Card pad="none">
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-900">
        {order.lines.map((l) => {
          const p = byId.get(l.productId)
          return (
            <li key={l.productId} className="flex items-center gap-3 px-4 py-3">
              {p ? <ProductArt product={p} detail="simple" className="size-12 rounded-xl" /> : <span className="size-12 rounded-xl bg-zinc-100 dark:bg-zinc-900" />}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{p?.name ?? l.productId}</p>
                <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">{t('order.lineQty', { qty: l.qty, price: formatINR(l.price) })}</p>
              </div>
              <p className="text-sm font-semibold tabular-nums">{formatINR(l.price * l.qty)}</p>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function PaymentCard({ order }: { order: Order }) {
  const { t } = useTranslation('shop')
  const f = useLocaleFormat()
  return (
    <Card className="flex items-center gap-3">
      <IconTile icon={<QrCode />} tone="info" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">{t('order.paidUpi')}</p>
        <p className="text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
          {f.date(order.createdAt, { day: 'numeric', month: 'short', year: 'numeric' })} · {f.time(order.createdAt)}
        </p>
      </div>
      <p className="text-[15px] font-semibold tabular-nums">{formatINR(order.total)}</p>
    </Card>
  )
}

/** Portal › Invoices, from the order: the GST invoice once packed, a note before that. */
function InvoiceLink({ order }: { order: Order }) {
  const { t } = useTranslation('invoice')
  if (!order.invoice) {
    return (
      <Card className="flex items-center gap-3">
        <IconTile icon={<FileClock />} />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-medium">{t('order.title')}</p>
          <p className="indic-relax text-[13px] text-zinc-500 dark:text-zinc-400">{t('order.pending')}</p>
        </div>
      </Card>
    )
  }
  return (
    <CardLink to={`/app/invoices/${order.id}`} className="flex items-center gap-3">
      <IconTile icon={<ReceiptText />} tone="brand" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-medium">{t('actions.view')}</p>
        <p className="truncate font-mono text-[13px] text-zinc-500 dark:text-zinc-400">{order.invoice.number}</p>
      </div>
      <ChevronRight className="size-4 shrink-0 text-zinc-300 dark:text-zinc-600" strokeWidth={2} />
    </CardLink>
  )
}

function OrderSkeleton() {
  return (
    <div className="space-y-4 px-4 pt-2">
      <Skeleton className="h-[360px] rounded-3xl" />
      <Skeleton className="h-[148px] rounded-3xl" />
      <Skeleton className="h-[200px] rounded-3xl" />
    </div>
  )
}

export function OrderPage() {
  const { t } = useTranslation('shop')
  const navigate = useNavigate()
  const { orderId = '' } = useParams()
  const { data: order, isPending, isError, refetch } = useOrder(orderId)
  const { data: products } = useProducts()
  const { data: member } = useMember()
  const add = useCart((s) => s.add)
  const byId = new Map((products ?? []).map((p) => [p.id, p]))

  const reorder = (o: Order) => {
    const available = o.lines.filter((l) => byId.has(l.productId))
    available.forEach((l) => add(l.productId, l.qty))
    const count = available.reduce((s, l) => s + l.qty, 0)
    toast.success(t('order.reordered', { count }), { action: { label: t('miniCart.view'), onClick: () => navigate('/app/cart') } })
  }

  const mrpTotal = order ? order.lines.reduce((s, l) => s + (byId.get(l.productId)?.mrp ?? l.price) * l.qty, 0) : 0

  return (
    <Page className={order ? 'pb-32' : undefined}>
      <PageHeader title={order?.id ?? t('order.title')} backTo="/app/orders" trailing={order && <StatusBadge status={order.status} />} />

      {isPending && <OrderSkeleton />}
      {isError && (
        <div className="px-4 pt-2">
          <LoadError onRetry={() => refetch()} />
        </div>
      )}
      {!isPending && !isError && !order && (
        <div className="px-4 pt-2">
          <Card>
            <EmptyState
              icon={<PackageSearch />}
              title={t('order.notFound')}
              body={t('order.notFoundBody')}
              action={
                <ButtonLink to="/app/orders" replace variant="secondary" size="sm">
                  {t('order.viewAll')}
                </ButtonLink>
              }
            />
          </Card>
        </div>
      )}

      {order && (
        <>
          <div className="space-y-6 px-4 pt-2">
            <motion.div {...enter(0)}>
              <StatusCard order={order} />
            </motion.div>
            <motion.section {...enter(1)} className="space-y-3">
              <SectionHeader title={t('order.items')} />
              <OrderItems order={order} byId={byId} />
            </motion.section>
            <motion.div {...enter(2)}>
              <SummaryCard mrpTotal={mrpTotal} total={order.total} bv={order.bv} bvLabel={t('summary.bvEarned')} totalLabel={t('summary.paid')} />
            </motion.div>
            <motion.div {...enter(2)}>
              <InvoiceLink order={order} />
            </motion.div>
            <motion.section {...enter(3)} className="space-y-3">
              <SectionHeader title={t('order.payment')} />
              <PaymentCard order={order} />
            </motion.section>
            <motion.section {...enter(4)}>
              <AddressCard member={member} title={t('order.address')} eta={false} />
            </motion.section>
          </div>
          <BottomBar>
            <div className="flex gap-2.5">
              <ButtonLink to="/app/account/support/new" variant="secondary" size="lg" className="flex-1 px-3" leading={<LifeBuoy className="size-[18px]" strokeWidth={1.75} />}>
                {t('order.needHelp')}
              </ButtonLink>
              <Button variant="brand" size="lg" className="flex-1 px-3" onClick={() => reorder(order)} leading={<RotateCcw className="size-[18px]" strokeWidth={2} />}>
                {t('order.reorder')}
              </Button>
            </div>
          </BottomBar>
        </>
      )}
    </Page>
  )
}
