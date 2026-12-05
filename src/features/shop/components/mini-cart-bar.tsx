import { ArrowRight, ShoppingBag } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { NumberRoll } from '@/components/ui/number-roll'
import { formatINR, formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { spring } from '@/lib/motion'
import type { CartTotals } from '../lib'

/** Space the page must leave so the last row can scroll clear of the bar. */
export const MINI_CART_SPACE = 'h-[76px]'

/**
 * Floating cart summary docked just above the tab bar while the cart has items.
 * Inverted ink so it reads as the next step, not another card.
 */
export function MiniCartBar({ totals }: { totals: CartTotals | null }) {
  const { t } = useTranslation('shop')
  const show = Boolean(totals && totals.count > 0)

  return (
    <AnimatePresence>
      {show && totals && (
        <motion.div
          key="mini-cart"
          initial={{ y: 28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 28, opacity: 0 }}
          transition={spring}
          className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] z-30 mx-auto w-full max-w-[430px] px-3"
        >
          <Link
            to="/app/cart"
            onClick={() => tick()}
            aria-label={t('miniCart.aria', { count: totals.count, amount: formatINR(totals.subtotal) })}
            className="flex h-[60px] items-center gap-3 rounded-[20px] bg-zinc-900 py-2 pr-2 pl-2.5 text-white shadow-[0_16px_40px_-16px_rgb(0_0_0/0.55),inset_0_1px_0_rgb(255_255_255/0.08)] transition-transform duration-150 ease-out-quint active:scale-[0.98] active:duration-0 dark:bg-zinc-100 dark:text-zinc-900 dark:shadow-[0_16px_40px_-16px_rgb(0_0_0/0.9)]"
          >
            <span className="relative flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-white/10 dark:bg-zinc-900/[0.07]">
              <ShoppingBag className="size-5" strokeWidth={1.75} />
              <span className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sprout px-1 text-[10px] font-bold text-forest-950 tabular-nums ring-2 ring-zinc-900 dark:bg-brand dark:text-sprout dark:ring-zinc-100">
                {totals.count}
              </span>
            </span>
            <span className="min-w-0 flex-1" aria-hidden>
              <NumberRoll
                value={formatINR(totals.subtotal)}
                rollIn={false}
                className="text-[17px] leading-none font-semibold tracking-tight"
                symbolClassName="mr-px text-[14px] font-medium opacity-60"
              />
              <span className="mt-1 block truncate text-xs text-white/60 tabular-nums dark:text-zinc-500">
                {t('miniCart.items', { count: totals.count })}
                <span className="px-1.5">·</span>
                <span className="font-medium text-sprout dark:text-forest-600">+{t('units.bv', { value: formatNumber(totals.bv) })}</span>
              </span>
            </span>
            <span className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[14px] bg-white px-3.5 text-sm font-semibold text-zinc-900 dark:bg-zinc-900 dark:text-white">
              {t('miniCart.view')}
              <ArrowRight className="size-4" strokeWidth={2} />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
