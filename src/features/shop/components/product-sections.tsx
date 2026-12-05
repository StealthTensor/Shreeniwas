import { Award, BadgeCheck, Check, Sprout } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import { SectionHeader } from '@/components/ui/section'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import type { Product } from '@/types/domain'
import { stockLevel } from '../lib'
import { Price, Rating } from './bits'
import { ProductArt } from './product-art'

const COPY_KEYS = ['a', 'b', 'c'] as const

/** Hero packshot with the merchandising badges laid over the tile. */
export function ProductHero({ product }: { product: Product }) {
  const { t } = useTranslation('shop')
  return (
    <div className="relative">
      <ProductArt product={product} className="aspect-[6/5] rounded-[28px]" />
      <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-1.5">
        {product.bestseller && (
          <span className="inline-flex h-7 items-center gap-1 rounded-full bg-white/85 px-2.5 text-xs font-medium text-amber-800 backdrop-blur-md dark:bg-zinc-950/70 dark:text-amber-300">
            <Award className="size-3.5" strokeWidth={2} />
            {t('featured.badge')}
          </span>
        )}
        {product.certified && (
          <span className="inline-flex h-7 items-center gap-1 rounded-full bg-white/85 px-2.5 text-xs font-medium text-forest-700 backdrop-blur-md dark:bg-zinc-950/70 dark:text-sprout">
            <BadgeCheck className="size-3.5" strokeWidth={2} />
            {t('product.certified')}
          </span>
        )}
      </div>
    </div>
  )
}

const STOCK_DOT = { in: 'bg-emerald-500', low: 'bg-amber-500', out: 'bg-zinc-400' } as const

/** Name, size/category, rating, price block and stock line. */
export function ProductSummary({ product }: { product: Product }) {
  const { t } = useTranslation('shop')
  const level = stockLevel(product)
  return (
    <div>
      <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
        <span className="tabular-nums">{product.size}</span>
        <span className="px-1.5">·</span>
        {t(`categoryLong.${product.category}`)}
      </p>
      <h2 className="mt-1 text-[26px] leading-tight font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{product.name}</h2>
      <Rating rating={product.rating} reviews={product.reviews} className="mt-2 text-[13px]" />
      <Price product={product} size="lg" className="mt-4" />
      <p className="mt-1.5 text-[13px] text-zinc-500 dark:text-zinc-400">{t('price.inclTaxes')}</p>
      <p className="mt-3 inline-flex items-center gap-2 text-[13px] font-medium text-zinc-700 dark:text-zinc-300">
        <span aria-hidden className={cn('size-2 rounded-full', STOCK_DOT[level])} />
        {level === 'in' ? t('stock.in') : level === 'low' ? t('stock.low', { count: product.stock }) : t('stock.out')}
      </p>
    </div>
  )
}

/** BV per unit: repurchases earn BV (commission base), never PV; PV comes from joining packages. */
export function ProductPoints({ product }: { product: Product }) {
  const { t } = useTranslation('shop')
  return (
    <Card>
      <div className="flex items-center gap-3.5 rounded-2xl bg-forest-50/70 p-3.5 dark:bg-zinc-900/60">
        <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-forest-700 ring-1 ring-forest-100 dark:bg-zinc-950 dark:text-sprout dark:ring-zinc-800">
          <Sprout className="size-5" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('product.bvLabel')}</p>
          <p className="mt-1 text-2xl leading-none font-semibold tracking-tight text-zinc-900 tabular-nums dark:text-zinc-50">
            {formatNumber(product.bv)}
            <span className="ml-1 text-sm font-medium text-zinc-500 dark:text-zinc-400">{t('common:metric.bv')}</span>
          </p>
        </div>
      </div>
      <p className="indic-relax mt-3 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">{t('product.bvHint')}</p>
    </Card>
  )
}

export function ProductBenefits({ product }: { product: Product }) {
  const { t } = useTranslation('shop')
  return (
    <section className="space-y-3">
      <SectionHeader title={t('product.benefits')} />
      <Card>
        <p className="indic-relax px-1 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">{t(`products.${product.id}.description`)}</p>
        <ul className="mt-4 space-y-3 border-t border-zinc-100 px-1 pt-4 dark:border-zinc-900">
          {COPY_KEYS.map((k) => (
            <li key={k} className="flex items-start gap-3">
              <span aria-hidden className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                <Check className="size-3" strokeWidth={3} />
              </span>
              <span className="indic-relax text-[15px] leading-snug text-zinc-800 dark:text-zinc-200">{t(`family.${product.category}.benefits.${k}`)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}

export function ProductHowTo({ product }: { product: Product }) {
  const { t } = useTranslation('shop')
  return (
    <section className="space-y-3">
      <SectionHeader title={t('product.howTo')} />
      <Card>
        <ol className="space-y-0">
          {COPY_KEYS.map((k, i) => (
            <li key={k} className="relative flex gap-3.5 pb-4 last:pb-0">
              {i < COPY_KEYS.length - 1 && <span aria-hidden className="absolute top-8 bottom-1 left-[13px] w-px bg-zinc-200 dark:bg-zinc-800" />}
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-xs font-semibold text-zinc-700 tabular-nums dark:border-zinc-800 dark:text-zinc-300">
                {i + 1}
              </span>
              <p className="indic-relax pt-1 text-[15px] leading-snug text-zinc-800 dark:text-zinc-200">{t(`family.${product.category}.howTo.${k}`)}</p>
            </li>
          ))}
        </ol>
      </Card>
    </section>
  )
}

/** Horizontal rail of the rest of the range. */
export function MoreProducts({ products }: { products: readonly Product[] }) {
  const { t } = useTranslation('shop')
  if (products.length === 0) return null
  return (
    <section className="space-y-3">
      <SectionHeader title={t('product.more')} action={{ label: t('common:actions.seeAll'), to: '/app/shop' }} />
      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1">
        {products.map((p) => (
          <li key={p.id} className="w-[148px] shrink-0 snap-start">
            <Link
              to={`/app/shop/${p.id}`}
              onClick={() => tick()}
              className="block rounded-3xl border border-zinc-200/80 bg-white p-2 transition-transform duration-150 ease-out-quint active:scale-[0.97] active:duration-0 dark:border-zinc-800/80 dark:bg-zinc-950"
            >
              <ProductArt product={p} detail="simple" className="aspect-square rounded-[18px]" />
              <p className="mt-2.5 line-clamp-1 px-1 text-[13px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{p.name}</p>
              <p className="mt-0.5 px-1 pb-1 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
                {formatINR(p.price)}
                <span className="px-1">·</span>
                {t('units.bv', { value: formatNumber(p.bv) })}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
