import { PackageSearch, Package, Truck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Page } from '@/components/layout/page'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { SectionHeader } from '@/components/ui/section'
import { Segmented } from '@/components/ui/segmented'
import { useScrolled } from '@/hooks/use-scrolled'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { EASE_OUT, enter } from '@/lib/motion'
import { useProducts } from '@/services/queries'
import { useCart } from '@/state/cart'
import { CartLink, LoadError } from './components/bits'
import { FeaturedCard, FeaturedCardSkeleton } from './components/featured-card'
import { MINI_CART_SPACE, MiniCartBar } from './components/mini-cart-bar'
import { ProductCard, ProductCardSkeleton } from './components/product-card'
import { CATEGORIES, priceCart, type CategoryFilter } from './lib'

const FILTERS: readonly CategoryFilter[] = ['all', ...CATEGORIES]

function Header() {
  const { t } = useTranslation('shop')
  return (
    <header className="flex items-end gap-2 px-4 pt-[max(env(safe-area-inset-top),14px)] pb-3">
      <div className="min-w-0 flex-1">
        <p className="indic-relax truncate text-[13px] text-zinc-500 dark:text-zinc-400">{t('eyebrow')}</p>
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{t('title')}</h1>
      </div>
      <Link
        to="/app/orders"
        onClick={() => tick()}
        className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-800 transition-[background-color,transform] duration-150 ease-out-quint hover:bg-zinc-50 active:scale-[0.96] active:duration-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900"
      >
        <Package className="size-[18px]" strokeWidth={1.75} />
        {t('orders.short')}
      </Link>
      <CartLink />
    </header>
  )
}

/** Category filter pinned under the status bar; gains a hairline + blur once content slides beneath. */
function CategoryBar({ value, onChange }: { value: CategoryFilter; onChange: (v: CategoryFilter) => void }) {
  const { t } = useTranslation('shop')
  const scrolled = useScrolled(76)
  return (
    <div
      className={cn(
        'sticky top-0 z-20 px-4 pt-[max(env(safe-area-inset-top),8px)] pb-2.5 transition-[background-color,border-color] duration-200',
        scrolled
          ? 'border-b border-forest-100 bg-canvas/85 backdrop-blur-xl backdrop-saturate-150 dark:border-zinc-800/70 dark:bg-black/80'
          : 'border-b border-transparent',
      )}
    >
      <Segmented
        block
        size="md"
        label={t('categories.label')}
        value={value}
        onChange={onChange}
        options={FILTERS.map((f) => ({ value: f, label: t(`categories.${f}`) }))}
      />
    </div>
  )
}

export function ShopPage() {
  const { t } = useTranslation('shop')
  const [filter, setFilter] = useState<CategoryFilter>('all')
  const { data: products, isPending, isError, refetch } = useProducts()
  const lines = useCart((s) => s.lines)
  const totals = products ? priceCart(lines, products) : null

  const visible = products?.filter((p) => filter === 'all' || p.category === filter) ?? []
  const featured = filter === 'all' ? products?.find((p) => p.bestseller) : undefined
  const hasCart = Boolean(totals && totals.count > 0)

  return (
    <Page tabs>
      <Header />
      <CategoryBar value={filter} onChange={setFilter} />

      <div className="space-y-6 px-4 pt-2">
        {isError && <LoadError onRetry={() => refetch()} />}

        {isPending && (
          <>
            <FeaturedCardSkeleton />
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          </>
        )}

        <AnimatePresence initial={false}>
          {featured && (
            <motion.div
              key="featured"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.36, ease: EASE_OUT }}
            >
              <FeaturedCard product={featured} />
            </motion.div>
          )}
        </AnimatePresence>

        {products && (
          <motion.section {...enter(1)} aria-labelledby="shop-grid-title" className="space-y-3">
            <SectionHeader
              title={<span id="shop-grid-title">{t(filter === 'all' ? 'grid.all' : `categoryLong.${filter}`)}</span>}
              trailing={<span className="text-sm text-zinc-500 tabular-nums dark:text-zinc-400">{t('grid.count', { count: visible.length })}</span>}
            />
            {visible.length === 0 ? (
              <Card>
                <EmptyState icon={<PackageSearch />} title={t('grid.empty')} body={t('grid.emptyBody')} />
              </Card>
            ) : (
              <ul className="grid grid-cols-2 gap-3">
                <AnimatePresence initial={false} mode="popLayout">
                  {visible.map((p) => (
                    <motion.li
                      key={p.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.28, ease: EASE_OUT }}
                    >
                      <ProductCard product={p} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </motion.section>
        )}

        {products && (
          <p className="indic-relax flex items-start gap-2.5 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
            <Truck className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            {t('footnote')}
          </p>
        )}
      </div>

      {hasCart && <div aria-hidden className={MINI_CART_SPACE} />}
      <MiniCartBar totals={totals} />
    </Page>
  )
}
