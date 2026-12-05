import { ArrowRight, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { BottomBar } from '@/components/layout/page'
import { Button, buttonClass } from '@/components/ui/button'
import { formatINR } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { useCart } from '@/state/cart'
import type { Product } from '@/types/domain'
import { maxQty } from '../lib'
import { QtyStepper } from './qty-stepper'

/**
 * Sticky purchase bar. Before adding, the stepper picks how many; once the product is in
 * the cart the same stepper edits the cart line live and the CTA becomes "Go to cart".
 */
export function ProductBar({ product }: { product: Product }) {
  const { t } = useTranslation('shop')
  const navigate = useNavigate()
  const inCart = useCart((s) => s.lines.find((l) => l.productId === product.id)?.qty ?? 0)
  const add = useCart((s) => s.add)
  const setQty = useCart((s) => s.setQty)
  const [draft, setDraft] = useState(1)
  const max = maxQty(product)

  if (max === 0) {
    return (
      <BottomBar>
        <Button size="lg" block disabled>
          {t('stock.out')}
        </Button>
      </BottomBar>
    )
  }

  const qty = inCart > 0 ? inCart : Math.min(draft, max)
  const atMax = qty >= max

  return (
    <BottomBar>
      <div className="flex items-center gap-3">
        <QtyStepper
          variant="outline"
          className="w-[132px] shrink-0"
          value={qty}
          max={max}
          min={1}
          onChange={(n) => (inCart > 0 ? setQty(product.id, n) : setDraft(n))}
          onRemove={inCart > 0 ? () => setQty(product.id, 0) : undefined}
          label={t('control.qtyOf', { name: product.name })}
        />
        {inCart > 0 ? (
          <Button size="lg" className="min-w-0 flex-1 px-4" onClick={() => navigate('/app/cart')} trailing={<ArrowRight className="size-[18px]" strokeWidth={2} />}>
            {t('product.goToCart')}
          </Button>
        ) : (
          <button
            type="button"
            className={buttonClass('brand', 'lg', false, 'min-w-0 flex-1 justify-start gap-2.5 px-4')}
            onClick={() => {
              tick()
              add(product.id, qty)
              setDraft(1)
            }}
          >
            <ShoppingBag className="size-[18px] shrink-0" strokeWidth={2} />
            {/* Two lines so long labels (ta, te) and 5-digit totals never truncate each other. */}
            <span className="flex min-w-0 flex-col items-start text-left leading-tight">
              <span className="max-w-full truncate">{t('product.addToCart')}</span>
              <span className="text-[13px] font-medium tabular-nums opacity-75">{formatINR(product.price * qty)}</span>
            </span>
          </button>
        )}
      </div>
      <p className="mt-2 h-4 text-center text-xs text-zinc-500 tabular-nums dark:text-zinc-400" aria-live="polite">
        {atMax ? t('stepper.maxHint', { count: max }) : inCart > 0 ? t('product.inCart', { count: inCart }) : t('product.freeDelivery')}
      </p>
    </BottomBar>
  )
}
