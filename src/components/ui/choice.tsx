import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'

interface ChoiceProps {
  selected: boolean
  onSelect: () => void
  title: ReactNode
  subtitle?: ReactNode
  leading?: ReactNode
  className?: string
}

/** Large radio tile — language, payment method, placement side. Big target, clear state. */
export function Choice({ selected, onSelect, title, subtitle, leading, className }: ChoiceProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => {
        tick()
        onSelect()
      }}
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-[border-color,background-color,box-shadow,transform] duration-150 ease-out-quint active:scale-[0.99] active:duration-0',
        selected
          ? 'border-zinc-900 bg-white shadow-[0_0_0_1px_var(--color-zinc-900)] dark:border-zinc-100 dark:bg-zinc-950 dark:shadow-[0_0_0_1px_var(--color-zinc-100)]'
          : 'border-zinc-200 bg-white hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700',
        className,
      )}
    >
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</span>
        {subtitle && <span className="mt-0.5 block text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</span>}
      </span>
      <span
        className={cn(
          'flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-150',
          selected ? 'border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100' : 'border-zinc-300 dark:border-zinc-700',
        )}
      >
        <AnimatePresence initial={false}>
          {selected && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={springSnappy}>
              <Check className="size-3.5 text-white dark:text-zinc-900" strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </button>
  )
}
