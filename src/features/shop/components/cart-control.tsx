import { Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'
import { useCart } from '@/state/cart'
import type { Product } from '@/types/domain'
import { maxQty } from '../lib'
import { QtyStepper } from './qty-stepper'

const addCls: Record<'default' | 'brand', string> = {
  default: 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200/70 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800',
  brand: 'bg-sprout text-forest-950 hover:brightness-105',
}

interface CartControlProps {
  product: Product
  variant?: 'default' | 'brand'
  className?: string
}

/**
 * Inline add-to-cart: a quiet "Add" pill that morphs into an ink − qty + stepper once the
 * product is in the cart, so what you've picked stands out in the grid. One 44px slot, no reflow.
 */
export function CartControl({ product, variant = 'default', className }: CartControlProps) {
  const { t } = useTranslation('shop')
  const qty = useCart((s) => s.lines.find((l) => l.productId === product.id)?.qty ?? 0)
  const add = useCart((s) => s.add)
  const setQty = useCart((s) => s.setQty)
  const max = maxQty(product)

  if (max === 0) {
    return (
      <div className={cn('flex h-11 items-center justify-center rounded-2xl border border-dashed border-zinc-300 text-sm font-medium text-zinc-500 dark:border-zinc-700 dark:text-zinc-400', className)}>
        {t('stock.out')}
      </div>
    )
  }

  return (
    <div className={cn('relative z-10 h-11', className)}>
      <AnimatePresence initial={false}>
        {qty === 0 ? (
          <motion.button
            key="add"
            type="button"
            aria-label={t('control.addNamed', { name: product.name })}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={springSnappy}
            onClick={() => {
              tick()
              add(product.id)
            }}
            className={cn(
              'absolute inset-0 inline-flex items-center justify-center gap-1.5 rounded-2xl text-[15px] font-semibold transition-[background-color,filter] duration-150 active:brightness-95',
              addCls[variant],
            )}
          >
            <Plus className="size-[18px]" strokeWidth={2.25} />
            {t('control.add')}
          </motion.button>
        ) : (
          <motion.div
            key="stepper"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <QtyStepper
              morph
              value={qty}
              max={max}
              min={0}
              onChange={(n) => setQty(product.id, n)}
              onRemove={() => setQty(product.id, 0)}
              label={t('control.qtyOf', { name: product.name })}
              variant={variant === 'brand' ? 'brand' : 'ink'}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
