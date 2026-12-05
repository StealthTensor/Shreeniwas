import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import type { Product } from '@/types/domain'
import { stockLevel } from '../lib'
import { Price, Rating } from './bits'
import { CartControl } from './cart-control'
import { ProductArt } from './product-art'

const chip = 'inline-flex h-6 items-center rounded-full px-2 text-[11px] font-semibold tabular-nums backdrop-blur-md'

/** Grid card. The name link stretches over the whole card; the cart control sits above it. */
export function ProductCard({ product, className }: { product: Product; className?: string }) {
  const { t } = useTranslation('shop')
  const level = stockLevel(product)
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-3xl border border-zinc-200/80 bg-white p-2 transition-transform duration-150 ease-out-quint has-[h3_a:active]:scale-[0.985] has-[h3_a:active]:duration-0 dark:border-zinc-800/80 dark:bg-zinc-950',
        className,
      )}
    >
      <div className="relative">
        <ProductArt product={product} className="pointer-events-none aspect-square rounded-[18px]" />
        <span className={cn(chip, 'absolute top-2 left-2 bg-white/85 text-zinc-900 dark:bg-zinc-950/70 dark:text-zinc-100')}>
          {t('units.bv', { value: formatNumber(product.bv) })}
        </span>
        {level !== 'in' && (
          <span
            className={cn(
              chip,
              'absolute bottom-2 left-2',
              level === 'low' ? 'bg-amber-100/90 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300' : 'bg-zinc-900/80 text-white',
            )}
          >
            {level === 'low' ? t('stock.lowShort', { count: product.stock }) : t('stock.out')}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-2.5">
        <h3 className="min-h-[2lh] text-[15px] leading-snug font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          <Link
            to={`/app/shop/${product.id}`}
            onClick={() => tick()}
            className="line-clamp-2 rounded-sm after:absolute after:inset-0 after:rounded-3xl after:content-['']"
          >
            {product.name}
          </Link>
        </h3>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="tabular-nums">{product.size}</span>
          <span aria-hidden className="size-0.5 rounded-full bg-zinc-300 dark:bg-zinc-600" />
          <Rating rating={product.rating} reviews={product.reviews} compact />
        </div>
        <Price product={product} className="mt-2.5" />
      </div>

      <CartControl product={product} className="mt-auto" />
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-3xl border border-zinc-200/80 bg-white p-2 dark:border-zinc-800/80 dark:bg-zinc-950">
      <div className="skeleton aspect-square rounded-[18px]" />
      <div className="space-y-2 px-1.5 pt-3 pb-2.5">
        <div className="skeleton h-4 w-4/5 rounded-md" />
        <div className="skeleton h-3 w-1/2 rounded-md" />
        <div className="skeleton mt-3 h-5 w-3/5 rounded-md" />
      </div>
      <div className="skeleton h-11 rounded-2xl" />
    </div>
  )
}
