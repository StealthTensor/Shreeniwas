import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface DetailRowProps {
  label: string
  children: ReactNode
  /** Monospace for IDs and codes. */
  mono?: boolean
  trailing?: ReactNode
}

/** Read-only label/value row. Values wrap instead of truncating — these are facts members check. */
export function DetailRow({ label, children, mono, trailing }: DetailRowProps) {
  return (
    <div className="flex min-h-[52px] items-center gap-4 px-4 py-3">
      <span className="indic-relax max-w-[42%] shrink-0 text-[13px] text-zinc-500 dark:text-zinc-400">{label}</span>
      <span
        className={cn(
          'indic-relax min-w-0 flex-1 text-right text-[15px] font-medium [overflow-wrap:anywhere] text-zinc-900 tabular-nums dark:text-zinc-100',
          mono && 'font-mono text-[14px] tracking-tight',
        )}
      >
        {children}
      </span>
      {trailing}
    </div>
  )
}
