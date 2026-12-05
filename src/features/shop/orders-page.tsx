import { ChevronRight, Package, ReceiptText } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardLink } from '@/components/ui/card'
import { IconTile } from '@/components/ui/icon-tile'
import { EmptyState } from '@/components/ui/empty-state'
import { Segmented } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import { EASE_OUT, enter } from '@/lib/motion'
import { useOrders, useProducts } from '@/services/queries'
import { LoadError } from './components/bits'
import { OrderCard } from './components/order-parts'
import { matchesFilter, type OrderFilter } from './lib'

const FILTERS: readonly OrderFilter[] = ['all', 'active', 'delivered']

export function OrdersPage() {
  const { t } = useTranslation('shop')
  const [filter, setFilter] = useState<OrderFilter>('all')
  const { data: orders, isPending, isError, refetch } = useOrders()
  const { data: products } = useProducts()
  const byId = new Map((products ?? []).map((p) => [p.id, p]))
  const visible = orders?.filter((o) => matchesFilter(o, filter)) ?? []

  return (
    <Page>
      <PageHeader title={t('orders.title')} large backTo="/app/shop" subtitle={t('orders.subtitle')} />
      <div className="space-y-4 px-4 pt-2">
        {orders && orders.length > 0 && (
          <motion.div {...enter(0)}>
            <CardLink to="/app/invoices" className="flex items-center gap-3">
              <IconTile icon={<ReceiptText />} tone="brand" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-medium">{t('invoice:list.title')}</span>
                <span className="block truncate text-[13px] text-zinc-500 dark:text-zinc-400">{t('invoice:order.link')}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-zinc-300 dark:text-zinc-600" strokeWidth={2} />
            </CardLink>
          </motion.div>
        )}
        {orders && orders.length > 0 && (
          <motion.div {...enter(0)}>
            <Segmented
              block
              size="md"
              label={t('orders.filter.label')}
              value={filter}
              onChange={setFilter}
              options={FILTERS.map((f) => ({ value: f, label: t(`orders.filter.${f}`) }))}
            />
          </motion.div>
        )}

        {isPending && (
          <div className="space-y-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-[132px] rounded-3xl" />
            ))}
          </div>
        )}
        {isError && <LoadError onRetry={() => refetch()} />}

        {orders && orders.length === 0 && (
          <Card>
            <EmptyState
              icon={<Package />}
              title={t('orders.empty')}
              body={t('orders.emptyBody')}
              action={
                <ButtonLink to="/app/shop" variant="brand">
                  {t('cart.browse')}
                </ButtonLink>
              }
            />
          </Card>
        )}

        {orders && orders.length > 0 && visible.length === 0 && (
          <Card>
            <EmptyState icon={<Package />} title={t(`orders.emptyFiltered.${filter}`)} />
          </Card>
        )}

        <ul className="space-y-3">
          <AnimatePresence initial={false} mode="popLayout">
            {visible.map((o, i) => (
              <motion.li
                key={o.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.12 } }}
                transition={{ duration: 0.36, ease: EASE_OUT, delay: Math.min(i, 6) * 0.03 }}
              >
                <OrderCard order={o} byId={byId} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </Page>
  )
}
