import { ArrowRight, ShoppingBag } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { NumberRoll } from '@/components/ui/number-roll'
import { RowsSkeleton } from '@/components/ui/skeleton'
import { formatINR } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useProducts } from '@/services/queries'
import { useCart } from '@/state/cart'
import { LoadError } from './components/bits'
import { CartLineRow } from './components/cart-line'
import { SummaryCard } from './components/summary-card'
import { priceCart, restoreCartLine } from './lib'

function EmptyCart() {
  const { t } = useTranslation('shop')
  return (
    <Card>
      <EmptyState
        icon={<ShoppingBag />}
        title={t('cart.empty')}
        body={t('cart.emptyBody')}
        action={
          <ButtonLink to="/app/shop" variant="brand">
            {t('cart.browse')}
          </ButtonLink>
        }
      />
    </Card>
  )
}

/** Remove now, offer Undo for a few seconds, and put the line back where it was. */
function useRemoveWithUndo() {
  const { t } = useTranslation('shop')
  const remove = useCart((s) => s.remove)
  return (productId: string, name: string) => {
    const lines = useCart.getState().lines
    const index = lines.findIndex((l) => l.productId === productId)
    const line = lines[index]
    if (!line) return
    remove(productId)
    toast(t('cart.removed', { name }), {
      duration: 5000,
      action: { label: t('cart.undo'), onClick: () => restoreCartLine(line, index) },
    })
  }
}

export function CartPage() {
  const { t } = useTranslation('shop')
  const lines = useCart((s) => s.lines)
  const setQty = useCart((s) => s.setQty)
  const removeWithUndo = useRemoveWithUndo()
  const { data: products, isPending, isError, refetch } = useProducts()
  const totals = products ? priceCart(lines, products) : null
  const hasItems = Boolean(totals && totals.count > 0)
  const isEmpty = lines.length === 0 || (totals !== null && totals.count === 0)

  return (
    <Page className={hasItems ? 'pb-36' : undefined}>
      <PageHeader
        title={t('cart.title')}
        large
        backTo="/app/shop"
        subtitle={totals && hasItems ? t('cart.subtitle', { count: totals.count }) : undefined}
      />

      <div className="space-y-6 px-4 pt-2">
        {isEmpty && <EmptyCart />}
        {!isEmpty && isPending && <RowsSkeleton rows={Math.min(lines.length, 4)} />}
        {!isEmpty && isError && <LoadError onRetry={() => refetch()} />}

        {totals && hasItems && (
          <>
            <motion.section {...enter(0)} aria-label={t('cart.itemsLabel')} className="space-y-2">
              <ul className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950 [&>*+*]:border-t [&>*+*]:border-zinc-100 dark:[&>*+*]:border-zinc-900">
                <AnimatePresence initial={false} mode="popLayout">
                  {totals.lines.map((line) => (
                    <CartLineRow
                      key={line.product.id}
                      line={line}
                      onQty={(n) => setQty(line.product.id, n)}
                      onRemove={() => removeWithUndo(line.product.id, line.product.name)}
                    />
                  ))}
                </AnimatePresence>
              </ul>
              <p className="px-1 text-center text-xs text-zinc-400 dark:text-zinc-500">{t('cart.swipeHint')}</p>
            </motion.section>

            <motion.div {...enter(1)}>
              <SummaryCard mrpTotal={totals.mrpTotal} total={totals.subtotal} bv={totals.bv} bvLabel={t('summary.bvEarn')} />
            </motion.div>
          </>
        )}
      </div>

      {totals && hasItems && (
        <BottomBar>
          <div className="flex items-center gap-4">
            <div className="min-w-0 pl-1">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t('summary.total')}</p>
              <NumberRoll
                value={formatINR(totals.subtotal)}
                rollIn={false}
                className="mt-1 text-[22px] leading-none font-semibold tracking-tight"
                symbolClassName="mr-0.5 text-base font-medium text-zinc-400"
              />
            </div>
            <ButtonLink to="/app/checkout" variant="brand" size="lg" className="flex-1" trailing={<ArrowRight className="size-[18px]" strokeWidth={2} />}>
              {t('cart.checkout')}
            </ButtonLink>
          </div>
        </BottomBar>
      )}
    </Page>
  )
}
