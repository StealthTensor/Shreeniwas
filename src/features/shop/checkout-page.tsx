import { CircleAlert, ShoppingBag } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { SectionHeader } from '@/components/ui/section'
import { RowsSkeleton } from '@/components/ui/skeleton'
import { formatINR } from '@/lib/format'
import { buzz } from '@/lib/haptics'
import { enter } from '@/lib/motion'
import { useMember, usePlaceOrder, useProducts } from '@/services/queries'
import { useCart } from '@/state/cart'
import type { Order } from '@/types/domain'
import { LoadError } from './components/bits'
import { AddressCard, ItemsCard, PaymentPicker } from './components/checkout-parts'
import { OrderSuccess } from './components/order-success'
import { SummaryCard } from './components/summary-card'
import { orderErrorKey, priceCart } from './lib'

type Method = Order['paymentMethod']

export function CheckoutPage() {
  const { t } = useTranslation('shop')
  const lines = useCart((s) => s.lines)
  const clear = useCart((s) => s.clear)
  const products = useProducts()
  const { data: member } = useMember()
  const placeOrder = usePlaceOrder()
  const [error, setError] = useState<string | null>(null)
  const [placed, setPlaced] = useState<Order | null>(null)

  if (placed) return <OrderSuccess order={placed} />

  const totals = products.data ? priceCart(lines, products.data) : null
  // No e-wallet: repurchase is paid by UPI.
  const method: Method = 'upi'
  const isEmpty = lines.length === 0 || (totals !== null && totals.count === 0)

  const submit = () => {
    if (!totals || placeOrder.isPending) return
    setError(null)
    placeOrder.mutate(
      { lines: totals.lines.map((l) => ({ productId: l.product.id, qty: l.qty })), paymentMethod: method },
      {
        onSuccess: (order) => {
          setPlaced(order)
          clear()
        },
        onError: (e) => {
          setError(t(orderErrorKey(e)))
          buzz()
        },
      },
    )
  }

  return (
    <Page className={isEmpty ? undefined : 'pb-40'}>
      <PageHeader title={t('checkout.title')} backTo="/app/cart" />

      <div className="space-y-6 px-4 pt-2">
        {isEmpty && (
          <Card>
            <EmptyState
              icon={<ShoppingBag />}
              title={t('cart.empty')}
              body={t('checkout.emptyBody')}
              action={
                <ButtonLink to="/app/shop" variant="brand" replace>
                  {t('cart.browse')}
                </ButtonLink>
              }
            />
          </Card>
        )}
        {!isEmpty && products.isPending && <RowsSkeleton rows={3} />}
        {!isEmpty && products.isError && <LoadError onRetry={() => products.refetch()} />}

        {totals && !isEmpty && (
          <>
            <motion.section {...enter(0)}>
              <AddressCard member={member} title={t('checkout.deliverTo')} />
            </motion.section>

            <motion.section {...enter(1)} className="space-y-3">
              <SectionHeader title={t('checkout.items', { count: totals.count })} action={{ label: t('common:actions.edit'), to: '/app/cart' }} />
              <ItemsCard lines={totals.lines} />
            </motion.section>

            <motion.section {...enter(2)} className="space-y-3">
              <SectionHeader title={t('checkout.payment')} />
              <PaymentPicker />
            </motion.section>

            <motion.div {...enter(3)}>
              <SummaryCard mrpTotal={totals.mrpTotal} total={totals.subtotal} bv={totals.bv} bvLabel={t('summary.bvEarn')} totalLabel={t('summary.toPay')} />
            </motion.div>
          </>
        )}
      </div>

      {totals && !isEmpty && (
        <BottomBar>
          <AnimatePresence initial={false}>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-2.5 flex items-start gap-2 rounded-xl bg-rose-50 px-3 py-2 text-[13px] text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
              >
                <CircleAlert className="mt-px size-4 shrink-0" strokeWidth={1.75} />
                {error}
              </motion.p>
            )}
          </AnimatePresence>
          <Button variant="brand" size="lg" block loading={placeOrder.isPending} onClick={submit}>
            {t('checkout.place', { amount: formatINR(totals.subtotal) })}
          </Button>
          <p className="mt-2 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
            {t('checkout.upiNote')}
          </p>
        </BottomBar>
      )}
    </Page>
  )
}
