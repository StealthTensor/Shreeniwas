import { Trash2, X } from 'lucide-react'
import { motion, useMotionValue, useTransform } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { IconButton } from '@/components/ui/icon-button'
import { formatINR, formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { spring } from '@/lib/motion'
import { maxQty, type PricedLine } from '../lib'
import { ProductArt } from './product-art'
import { QtyStepper } from './qty-stepper'

/** How far the row slides to reveal the remove affordance, and how far commits it. */
const SWIPE_REVEAL = 96
const SWIPE_COMMIT = 72

interface CartLineRowProps {
  line: PricedLine
  onQty: (qty: number) => void
  onRemove: () => void
}

/** Cart row: swipe left to remove (with an explicit button for everyone who won't). */
export function CartLineRow({ line, onQty, onRemove }: CartLineRowProps) {
  const { t } = useTranslation('shop')
  const { product, qty } = line
  const x = useMotionValue(0)
  const reveal = useTransform(x, [-SWIPE_REVEAL, -20, 0], [1, 0, 0])
  const iconScale = useTransform(x, [-SWIPE_COMMIT, -24], [1, 0.6])
  const href = `/app/shop/${product.id}`

  return (
    <motion.li layout exit={{ opacity: 0, x: -56, transition: { duration: 0.2 } }} transition={spring} className="relative overflow-hidden bg-white dark:bg-zinc-950">
      <motion.div
        aria-hidden
        style={{ opacity: reveal }}
        className="absolute inset-y-0 right-0 flex w-32 items-center justify-end bg-zinc-900 pr-8 text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        <motion.span style={{ scale: iconScale }}>
          <Trash2 className="size-5" strokeWidth={1.75} />
        </motion.span>
      </motion.div>

      <motion.div
        drag="x"
        style={{ x }}
        dragConstraints={{ left: -SWIPE_REVEAL, right: 0 }}
        dragElastic={{ left: 0.12, right: 0 }}
        dragSnapToOrigin
        onDragEnd={(_, info) => {
          if (info.offset.x < -SWIPE_COMMIT) onRemove()
        }}
        className="relative flex gap-3.5 bg-white p-3.5 dark:bg-zinc-950"
      >
        <Link to={href} onClick={() => tick()} className="shrink-0 self-start rounded-2xl" tabIndex={-1} aria-hidden>
          <ProductArt product={product} detail="simple" className="size-[76px] rounded-2xl" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1">
            <div className="min-w-0 flex-1 pt-0.5">
              <Link to={href} onClick={() => tick()} className="line-clamp-2 text-[15px] leading-snug font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                {product.name}
              </Link>
              <p className="mt-0.5 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
                {product.size}
                <span className="px-1">·</span>
                {t('cart.each', { price: formatINR(product.price) })}
              </p>
            </div>
            <IconButton
              label={t('cart.removeNamed', { name: product.name })}
              icon={<X className="size-[18px]" strokeWidth={1.75} />}
              className="-mt-2 -mr-2 text-zinc-400 dark:text-zinc-500"
              onClick={onRemove}
            />
          </div>
          <div className="mt-2.5 flex items-end justify-between gap-3">
            <QtyStepper
              className="w-[124px]"
              value={qty}
              max={maxQty(product)}
              min={1}
              onChange={onQty}
              onRemove={onRemove}
              label={t('control.qtyOf', { name: product.name })}
            />
            <div className="text-right">
              <p className="text-[15px] font-semibold text-zinc-900 tabular-nums dark:text-zinc-50">{formatINR(line.total)}</p>
              <p className="mt-0.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">{t('units.bv', { value: formatNumber(line.bv) })}</p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.li>
  )
}
