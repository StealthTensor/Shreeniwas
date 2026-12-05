import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import type { Tone } from './badge'

const tones: Record<Tone, string> = {
  neutral: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
  positive: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
  negative: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
  warning: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
  info: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400',
  brand: 'bg-forest-50 text-forest-700 dark:bg-sprout/10 dark:text-sprout',
}

interface IconTileProps {
  icon: ReactNode
  tone?: Tone
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function IconTile({ icon, tone = 'neutral', size = 'md', className }: IconTileProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center [&_svg]:stroke-[1.75]',
        size === 'sm' && 'size-8 rounded-[10px] [&_svg]:size-4',
        size === 'md' && 'size-10 rounded-xl [&_svg]:size-[18px]',
        size === 'lg' && 'size-12 rounded-2xl [&_svg]:size-5',
        tones[tone],
        className,
      )}
    >
      {icon}
    </span>
  )
}
