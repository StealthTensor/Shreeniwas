import { LayoutGroup, motion } from 'motion/react'
import { useId } from 'react'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { spring } from '@/lib/motion'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  size?: 'sm' | 'md'
  block?: boolean
  label: string
  className?: string
}

/** Kokonut segmented control — sliding pill on a recessed track. */
export function Segmented<T extends string>({ options, value, onChange, size = 'sm', block, label, className }: SegmentedProps<T>) {
  const id = useId()
  return (
    <LayoutGroup id={id}>
      <div
        role="radiogroup"
        aria-label={label}
        className={cn(
          'relative inline-flex rounded-full bg-zinc-100 p-0.5 dark:bg-zinc-900',
          block && 'flex w-full',
          className,
        )}
      >
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                if (active) return
                tick()
                onChange(o.value)
              }}
              className={cn(
                'relative z-0 rounded-full font-medium whitespace-nowrap transition-colors duration-150',
                size === 'sm' ? 'h-7 min-w-10 px-2.5 text-xs' : 'h-9 px-4 text-sm',
                block && 'flex-1',
                active ? 'text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200',
              )}
            >
              {active && (
                <motion.span
                  layoutId="pill"
                  transition={spring}
                  className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm ring-1 ring-black/[0.04] dark:bg-zinc-700 dark:ring-white/5"
                />
              )}
              {o.label}
            </button>
          )
        })}
      </div>
    </LayoutGroup>
  )
}
