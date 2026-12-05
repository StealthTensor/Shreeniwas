import { Check, MapPin, QrCode, Truck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { IconTile } from '@/components/ui/icon-tile'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { formatINR } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'
import type { Member } from '@/types/domain'
import type { PricedLine } from '../lib'
import { ProductArt } from './product-art'

/** Member's registered delivery address (read-only in the demo). */
export function AddressCard({ member, title, eta = true }: { member: Member | undefined; title: string; eta?: boolean }) {
  const { t } = useTranslation('shop')
  return (
    <Card>
      <div className="flex items-start gap-3">
        <IconTile icon={<MapPin />} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{title}</p>
          {member ? (
            <>
              <p className="mt-0.5 text-[15px] font-semibold tracking-tight">
                {member.firstName} {member.lastName}
              </p>
              <p className="indic-relax mt-1 text-sm leading-snug text-zinc-600 dark:text-zinc-400">
                {member.address.line1}, {member.address.landmark}
                <br />
                {member.address.city}, {member.address.state} <span className="tabular-nums">{member.address.pincode}</span>
              </p>
            </>
          ) : (
            <div className="mt-1.5 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3.5 w-52" />
            </div>
          )}
        </div>
      </div>
      {eta && (
        <p className="mt-3.5 flex items-center gap-2 border-t border-zinc-100 pt-3 text-[13px] text-zinc-600 dark:border-zinc-900 dark:text-zinc-400">
          <Truck className="size-4 shrink-0 text-sky-600 dark:text-sky-400" strokeWidth={1.75} />
          {t('checkout.eta')}
        </p>
      )}
    </Card>
  )
}

/** Compact item list with thumbs, qty and line totals. */
export function ItemsCard({ lines }: { lines: readonly PricedLine[] }) {
  const { t } = useTranslation('shop')
  return (
    <Card pad="none">
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-900">
        {lines.map((l) => (
          <li key={l.product.id} className="flex items-center gap-3 px-4 py-3">
            <ProductArt product={l.product} detail="simple" className="size-11 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">{l.product.name}</p>
              <p className="text-xs text-zinc-500 tabular-nums dark:text-zinc-400">{t('order.lineQty', { qty: l.qty, price: formatINR(l.product.price) })}</p>
            </div>
            <p className="text-sm font-semibold tabular-nums">{formatINR(l.total)}</p>
          </li>
        ))}
      </ul>
    </Card>
  )
}

interface PayOptionProps {
  selected: boolean
  disabled?: boolean
  onSelect: () => void
  icon: ReactNode
  title: string
  subtitle: ReactNode
  badge?: ReactNode
}

/** Radio tile like the kit's Choice, plus a real disabled state for an unaffordable wallet. */
function PayOption({ selected, disabled, onSelect, icon, title, subtitle, badge }: PayOptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled || undefined}
      onClick={() => {
        if (disabled) return
        tick()
        onSelect()
      }}
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-[border-color,box-shadow,transform] duration-150 ease-out-quint',
        disabled ? 'cursor-not-allowed border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950/50' : 'active:scale-[0.99] active:duration-0',
        !disabled && selected && 'border-zinc-900 bg-white shadow-[0_0_0_1px_var(--color-zinc-900)] dark:border-zinc-100 dark:bg-zinc-950 dark:shadow-[0_0_0_1px_var(--color-zinc-100)]',
        !disabled && !selected && 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700',
      )}
    >
      <span className={cn(disabled && 'opacity-50')}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className={cn('flex items-center gap-2 text-base font-semibold tracking-tight', disabled ? 'text-zinc-400 dark:text-zinc-500' : 'text-zinc-900 dark:text-zinc-50')}>
          {title}
          {badge}
        </span>
        <span className="mt-0.5 block text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</span>
      </span>
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
          selected && !disabled ? 'border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100' : 'border-zinc-300 dark:border-zinc-700',
        )}
      >
        <AnimatePresence initial={false}>
          {selected && !disabled && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={springSnappy}>
              <Check className="size-3.5 text-white dark:text-zinc-900" strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  )
}

/** Repurchase is paid by UPI (the e-wallet is not used), so this is one fixed choice. */
export function PaymentPicker() {
  const { t } = useTranslation('shop')
  return (
    <div role="radiogroup" aria-label={t('checkout.payment')} className="space-y-2.5">
      <PayOption selected onSelect={() => {}} icon={<IconTile icon={<QrCode />} tone="info" />} title={t('checkout.upi')} subtitle={t('checkout.upiSub')} />
    </div>
  )
}
