import { CircleAlert, ShoppingBag, Star } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatCompact, formatINR, formatNumber, intlLocale } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'
import { cartCount, useCart } from '@/state/cart'
import type { Product } from '@/types/domain'
import { discountPct } from '../lib'

/** Rating to one decimal in the reader's locale (4.6 / 4,6), Latin digits always. */
export function useRatingFormat() {
  const { lng } = useLocaleFormat()
  const nf = new Intl.NumberFormat(intlLocale(lng), { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return (value: number) => nf.format(value)
}

interface RatingProps {
  rating: number
  reviews?: number
  compact?: boolean
  className?: string
}

export function Rating({ rating, reviews, compact, className }: RatingProps) {
  const { t } = useTranslation('shop')
  const fmt = useRatingFormat()
  return (
    <span className={cn('inline-flex items-center gap-1 text-xs text-zinc-500 tabular-nums dark:text-zinc-400', className)}>
      <Star aria-hidden className="size-3.5 shrink-0 fill-amber-400 text-amber-400" strokeWidth={0} />
      <span className="sr-only">{t('rating.label', { rating: fmt(rating) })}</span>
      <span aria-hidden className="font-medium text-zinc-700 dark:text-zinc-300">
        {fmt(rating)}
      </span>
      {reviews !== undefined &&
        (compact ? (
          <span>({formatCompact(reviews)})</span>
        ) : (
          <span>· {t('rating.reviews', { count: reviews, formatted: formatNumber(reviews) })}</span>
        ))}
    </span>
  )
}

interface PriceProps {
  product: Pick<Product, 'price' | 'mrp'>
  size?: 'sm' | 'lg'
  className?: string
}

/** Price, struck MRP, and discount — emerald because a discount is money kept. */
export function Price({ product, size = 'sm', className }: PriceProps) {
  const { t } = useTranslation('shop')
  const pct = discountPct(product)
  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 tabular-nums', className)}>
      <span className={cn('font-semibold tracking-tight text-zinc-900 dark:text-zinc-50', size === 'lg' ? 'text-[32px] leading-none tracking-[-0.02em]' : 'text-[17px] leading-tight')}>
        {formatINR(product.price)}
      </span>
      {pct > 0 && (
        <>
          <span className={cn('text-zinc-400 line-through decoration-zinc-400/70 dark:text-zinc-500', size === 'lg' ? 'text-base' : 'text-xs')}>
            <span className="sr-only">{t('price.mrp')} </span>
            {formatINR(product.mrp)}
          </span>
          <span className={cn('font-medium text-emerald-600 dark:text-emerald-400', size === 'lg' ? 'text-base' : 'text-xs')}>{t('price.off', { pct })}</span>
        </>
      )}
    </p>
  )
}

/** Header cart button. Ink badge (not rose — a full cart is not an alert), pops on change. */
export function CartLink({ className }: { className?: string }) {
  const { t } = useTranslation('shop')
  const count = useCart((s) => cartCount(s.lines))
  const label = count > 0 ? t('cart.linkCount', { count }) : t('cart.title')
  return (
    <Link
      to="/app/cart"
      aria-label={label}
      title={label}
      onClick={() => tick()}
      className={cn(
        'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-800 transition-[background-color,transform] duration-150 ease-out-quint hover:bg-zinc-50 active:scale-[0.94] active:duration-0 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900',
        className,
      )}
    >
      <ShoppingBag className="size-5" strokeWidth={1.75} />
      <AnimatePresence initial={false}>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={springSnappy}
            className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-zinc-900 px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 dark:ring-black"
          >
            {count > 99 ? '99+' : count}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  )
}

/** Load failure card with retry, shared by every shop screen. */
export function LoadError({ onRetry, className }: { onRetry: () => void; className?: string }) {
  const { t } = useTranslation('common')
  return (
    <Card className={className}>
      <div role="alert">
        <EmptyState
          icon={<CircleAlert />}
          title={t('errors.loadFailed')}
          action={
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {t('actions.retry')}
            </Button>
          }
        />
      </div>
    </Card>
  )
}
