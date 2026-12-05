import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'

interface FilterChipProps {
  selected: boolean
  onToggle: () => void
  children: ReactNode
  dot?: string
}

/** Toggle pill. 36px visual, 44px hit area via an invisible ::before. */
export function FilterChip({ selected, onToggle, children, dot }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => {
        tick()
        onToggle()
      }}
      className={cn(
        'relative inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-[13px] font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 ease-out-quint active:scale-[0.96] active:duration-0',
        'before:absolute before:inset-x-0 before:-inset-y-1',
        selected
          ? 'border-forest-700 bg-forest-700 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-zinc-700',
      )}
    >
      {selected ? (
        <Check className="size-3.5" strokeWidth={2.5} />
      ) : (
        dot && <span aria-hidden className={cn('size-2 rounded-full', dot)} />
      )}
      {children}
    </button>
  )
}
