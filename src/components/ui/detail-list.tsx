import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Receipt-style key/value list inside a card: hairline-divided, values right-aligned. */
export function DetailList({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn('[&>*+*]:border-t [&>*+*]:border-zinc-100 dark:[&>*+*]:border-zinc-900', className)}>{children}</dl>
}

interface DetailRowProps {
  label: string
  children: ReactNode
  trailing?: ReactNode
  mono?: boolean
}

export function DetailRow({ label, children, trailing, mono }: DetailRowProps) {
  return (
    <div className="flex min-h-[52px] items-center gap-3 px-4 py-2.5">
      <dt className="indic-relax shrink-0 text-[14px] text-zinc-500 dark:text-zinc-400">{label}</dt>
      <dd
        className={cn(
          'min-w-0 flex-1 text-right text-[14px] font-medium text-zinc-900 tabular-nums dark:text-zinc-100',
          mono && 'font-mono text-[13px] tracking-tight',
        )}
      >
        {children}
      </dd>
      {trailing && <span className="-my-1 -mr-2 shrink-0">{trailing}</span>}
    </div>
  )
}
