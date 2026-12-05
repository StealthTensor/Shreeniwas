import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type Tone = 'neutral' | 'positive' | 'negative' | 'warning' | 'info' | 'brand'

const tones: Record<Tone, string> = {
  neutral: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800/80 dark:text-zinc-300',
  positive: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400',
  negative: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400',
  info: 'bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-400',
  brand: 'bg-forest-50 text-forest-700 dark:bg-sprout/10 dark:text-sprout',
}

const dots: Record<Tone, string> = {
  neutral: 'bg-zinc-400',
  positive: 'bg-emerald-500',
  negative: 'bg-rose-500',
  warning: 'bg-amber-500',
  info: 'bg-sky-500',
  brand: 'bg-forest-500 dark:bg-sprout',
}

interface BadgeProps {
  tone?: Tone
  dot?: boolean
  size?: 'sm' | 'md'
  children: ReactNode
  className?: string
}

export function Badge({ tone = 'neutral', dot, size = 'md', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium whitespace-nowrap',
        size === 'sm' ? 'h-5 px-1.5 text-[11px]' : 'h-6 px-2 text-xs',
        tones[tone],
        className,
      )}
    >
      {dot && <span className={cn('size-1.5 rounded-full', dots[tone])} />}
      {children}
    </span>
  )
}
