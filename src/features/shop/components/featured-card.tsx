import { Award, Star } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { formatINR, formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import type { Product } from '@/types/domain'
import { discountPct } from '../lib'
import { useRatingFormat } from './bits'
import { CartControl } from './cart-control'
import { ProductArt } from './product-art'

/** Shop's signature surface: the bestseller on forest, the one brand-filled card on this tab. */
export function FeaturedCard({ product }: { product: Product }) {
  const { t } = useTranslation('shop')
  const fmt = useRatingFormat()
  const pct = discountPct(product)

  return (
    <section
      aria-label={t('featured.label')}
      className="relative isolate overflow-hidden surface-brand rounded-[28px] p-5 text-white "
    >

      <div className="flex gap-2">
        <div className="min-w-0 flex-1 pt-0.5">
          <span className="inline-flex h-6 items-center gap-1 rounded-full bg-sprout/15 px-2 text-xs font-medium text-sprout">
            <Award className="size-3.5" strokeWidth={2} />
            {t('featured.badge')}
          </span>
          <h2 className="mt-3 text-[22px] leading-tight font-semibold tracking-tight">
            <Link
              to={`/app/shop/${product.id}`}
              onClick={() => tick()}
              className="rounded-sm after:absolute after:inset-0 after:rounded-[28px] after:content-['']"
            >
              {product.name}
            </Link>
          </h2>
          <p className="indic-relax mt-1.5 line-clamp-2 text-[13px] leading-snug text-white/60">{t(`products.${product.id}.tagline`)}</p>
        </div>
        <ProductArt product={product} bare className="pointer-events-none -mt-3 -mr-3 -mb-1 h-[156px] w-[124px] shrink-0" />
      </div>

      <div className="mt-1 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
            <span className="text-[26px] leading-none font-semibold tracking-[-0.02em]">{formatINR(product.price)}</span>
            {pct > 0 && (
              <span className="text-sm text-white/45 line-through decoration-white/40">
                <span className="sr-only">{t('price.mrp')} </span>
                {formatINR(product.mrp)}
              </span>
            )}
          </p>
          <p className="mt-2 flex items-center gap-2 text-[13px] text-white/60 tabular-nums">
            <span className="font-medium text-sprout">{t('units.bv', { value: formatNumber(product.bv) })}</span>
            <span aria-hidden className="size-0.5 rounded-full bg-white/30" />
            <span className="inline-flex items-center gap-1">
              <Star aria-hidden className="size-3.5 fill-amber-300 text-amber-300" strokeWidth={0} />
              <span className="sr-only">{t('rating.label', { rating: fmt(product.rating) })}</span>
              <span aria-hidden>{fmt(product.rating)}</span>
            </span>
            {pct > 0 && (
              <>
                <span aria-hidden className="size-0.5 rounded-full bg-white/30" />
                <span>{t('price.off', { pct })}</span>
              </>
            )}
          </p>
        </div>
      </div>

      <CartControl product={product} variant="brand" className="mt-4" />
    </section>
  )
}

export function FeaturedCardSkeleton() {
  return (
    <div className="surface-brand rounded-[28px] p-5">
      <div className="h-6 w-24 rounded-full bg-white/10" />
      <div className="mt-3 h-6 w-48 rounded-md bg-white/10" />
      <div className="mt-2 h-4 w-40 rounded-md bg-white/10" />
      <div className="mt-10 h-7 w-28 rounded-md bg-white/10" />
      <div className="mt-4 h-11 rounded-2xl bg-white/10" />
    </div>
  )
}
