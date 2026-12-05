import { PackageSearch } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { enter } from '@/lib/motion'
import { useProduct, useProducts } from '@/services/queries'
import { CartLink, LoadError } from './components/bits'
import { ProductBar } from './components/product-bar'
import { MoreProducts, ProductBenefits, ProductHero, ProductHowTo, ProductPoints, ProductSummary } from './components/product-sections'

function ProductSkeleton() {
  return (
    <div className="space-y-5 px-4 pt-1">
      <Skeleton className="aspect-[6/5] rounded-[28px]" />
      <div className="space-y-2.5">
        <Skeleton className="h-3.5 w-32" />
        <Skeleton className="h-7 w-3/4" />
        <Skeleton className="h-3.5 w-40" />
        <Skeleton className="mt-4 h-8 w-44" />
      </div>
      <Skeleton className="h-[132px] rounded-3xl" />
    </div>
  )
}

export function ProductPage() {
  const { t } = useTranslation('shop')
  const { productId = '' } = useParams()
  const { data: product, isPending, isError, refetch } = useProduct(productId)
  const { data: all } = useProducts()
  const others = all?.filter((p) => p.id !== productId) ?? []

  const title = product ? t(`categoryLong.${product.category}`) : t('product.title')

  return (
    <Page className={product ? 'pb-36' : undefined}>
      <PageHeader title={title} backTo="/app/shop" trailing={<CartLink className="border-transparent bg-transparent dark:border-transparent dark:bg-transparent" />} />

      {isPending && <ProductSkeleton />}
      {isError && (
        <div className="px-4 pt-2">
          <LoadError onRetry={() => refetch()} />
        </div>
      )}
      {!isPending && !isError && !product && (
        <div className="px-4 pt-2">
          <Card>
            <EmptyState
              icon={<PackageSearch />}
              title={t('product.notFound')}
              body={t('product.notFoundBody')}
              action={
                <ButtonLink to="/app/shop" replace variant="secondary" size="sm">
                  {t('cart.browse')}
                </ButtonLink>
              }
            />
          </Card>
        </div>
      )}

      {product && (
        <>
          <div className="space-y-6 px-4 pt-1">
            <motion.div {...enter(0)}>
              <ProductHero product={product} />
            </motion.div>
            <motion.div {...enter(1)} className="px-1">
              <ProductSummary product={product} />
            </motion.div>
            <motion.div {...enter(2)}>
              <ProductPoints product={product} />
            </motion.div>
            <motion.div {...enter(3)}>
              <ProductBenefits product={product} />
            </motion.div>
            <motion.div {...enter(4)}>
              <ProductHowTo product={product} />
            </motion.div>
            <motion.div {...enter(5)}>
              <MoreProducts products={others} />
            </motion.div>
          </div>
          <ProductBar key={product.id} product={product} />
        </>
      )}
    </Page>
  )
}
