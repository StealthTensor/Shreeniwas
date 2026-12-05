import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'
import type { ThemePref } from '@/state/prefs'

interface Palette {
  screen: string
  surface: string
  ink: string
  faint: string
  bar: string
}

/** Fixed palettes: a preview shows what a theme looks like, whatever theme the app is in now. */
const LIGHT: Palette = { screen: 'bg-zinc-50', surface: 'bg-white border-zinc-200', ink: 'bg-zinc-300', faint: 'bg-zinc-200', bar: 'bg-white border-zinc-200' }
const DARK: Palette = { screen: 'bg-black', surface: 'bg-zinc-900 border-zinc-800', ink: 'bg-zinc-600', faint: 'bg-zinc-800', bar: 'bg-zinc-950 border-zinc-800' }

function MiniScreen({ p }: { p: Palette }) {
  return (
    <span className={cn('absolute inset-0 flex flex-col gap-1.5 p-2', p.screen)}>
      <span className="flex items-center gap-1">
        <span className={cn('size-2.5 rounded-full', p.ink)} />
        <span className={cn('h-1.5 w-8 rounded-full', p.ink)} />
      </span>
      <span className="relative flex h-[30%] flex-col justify-between overflow-hidden rounded-lg bg-brand p-1.5">
        <span className="h-1 w-6 rounded-full bg-white/30" />
        <span className="h-2 w-10 rounded-full bg-white/80" />
        <span className="h-1.5 w-7 rounded-full bg-sprout" />
      </span>
      {[0, 1].map((i) => (
        <span key={i} className={cn('flex items-center gap-1 rounded-md border p-1', p.surface)}>
          <span className={cn('size-2.5 rounded', p.faint)} />
          <span className={cn('h-1 flex-1 rounded-full', p.faint)} />
        </span>
      ))}
      <span className={cn('mt-auto -mx-2 -mb-2 flex justify-around border-t px-1 py-1.5', p.bar)}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={cn('size-1.5 rounded-full', i === 0 ? 'bg-forest-500' : p.ink)} />
        ))}
      </span>
    </span>
  )
}

function Mockup({ value }: { value: ThemePref }) {
  if (value === 'light') return <MiniScreen p={LIGHT} />
  if (value === 'dark') return <MiniScreen p={DARK} />
  return (
    <>
      <MiniScreen p={LIGHT} />
      <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
        <MiniScreen p={DARK} />
      </span>
    </>
  )
}

interface ThemeTileProps {
  value: ThemePref
  selected: boolean
  onSelect: () => void
  label: string
  icon: ReactNode
}

/** Radio tile drawn as a miniature of the app in that theme. */
export function ThemeTile({ value, selected, onSelect, label, icon }: ThemeTileProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => {
        tick()
        onSelect()
      }}
      className="group flex min-w-0 flex-col items-center gap-2.5 rounded-3xl p-1 transition-transform duration-150 ease-out-quint active:scale-[0.97] active:duration-0"
    >
      <span
        className={cn(
          'relative block aspect-[9/14] w-full overflow-hidden rounded-[20px] border transition-[border-color,box-shadow] duration-150',
          selected
            ? 'border-zinc-900 shadow-[0_0_0_1px_var(--color-zinc-900)] dark:border-zinc-100 dark:shadow-[0_0_0_1px_var(--color-zinc-100)]'
            : 'border-zinc-200 group-hover:border-zinc-300 dark:border-zinc-800 dark:group-hover:border-zinc-700',
        )}
      >
        <Mockup value={value} />
        <AnimatePresence initial={false}>
          {selected && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={springSnappy}
              className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-zinc-900 text-white ring-2 ring-white dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-950"
            >
              <Check className="size-3.5" strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span
        className={cn(
          'flex items-center gap-1.5 text-sm font-medium transition-colors [&_svg]:size-4',
          selected ? 'text-zinc-900 dark:text-zinc-50' : 'text-zinc-500 dark:text-zinc-400',
        )}
      >
        {icon}
        {label}
      </span>
    </button>
  )
}
