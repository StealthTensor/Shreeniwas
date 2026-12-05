import { motion } from 'motion/react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { SHAKE } from '@/lib/motion'
import type { TicketCategory } from '@/types/domain'
import { CATEGORY_ICON, TICKET_CATEGORIES } from '../meta'

interface CategoryPickerProps {
  value: TicketCategory | null
  onChange: (value: TicketCategory) => void
  label: string
  error?: string | null
}

/** Compact two-up radio tiles. A one-line hint under each label tells members which to pick. */
export function CategoryPicker({ value, onChange, label, error }: CategoryPickerProps) {
  const { t } = useTranslation('account')
  const labelId = useId()
  return (
    <div className="space-y-1.5">
      <p id={labelId} className="px-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">
        {label}
      </p>
      <motion.div
        key={error ?? 'ok'}
        animate={error ? SHAKE : undefined}
        role="radiogroup"
        aria-labelledby={labelId}
        aria-invalid={Boolean(error) || undefined}
        className="grid grid-cols-2 gap-2"
      >
        {TICKET_CATEGORIES.map((c) => {
          const Icon = CATEGORY_ICON[c]
          const selected = value === c
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                tick()
                onChange(c)
              }}
              className={cn(
                'flex min-h-[76px] items-start gap-2.5 rounded-2xl border bg-white p-3 text-left transition-[border-color,box-shadow,transform] duration-150 ease-out-quint active:scale-[0.98] active:duration-0 dark:bg-zinc-950',
                c === 'other' && 'col-span-2 min-h-0',
                selected
                  ? 'border-zinc-900 shadow-[0_0_0_1px_var(--color-zinc-900)] dark:border-zinc-100 dark:shadow-[0_0_0_1px_var(--color-zinc-100)]'
                  : error
                    ? 'border-rose-300 dark:border-rose-500/50'
                    : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700',
              )}
            >
              <span
                className={cn(
                  'inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] transition-colors duration-150',
                  selected ? 'bg-forest-700 text-white dark:bg-zinc-100 dark:text-zinc-900' : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
                )}
              >
                <Icon className="size-4" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{t(`category.${c}.label`)}</span>
                <span className="indic-relax mt-0.5 line-clamp-2 block text-xs leading-snug text-zinc-500 dark:text-zinc-400">{t(`category.${c}.hint`)}</span>
              </span>
            </button>
          )
        })}
      </motion.div>
      {error && (
        <p role="alert" className="px-1 text-[13px] text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  )
}
