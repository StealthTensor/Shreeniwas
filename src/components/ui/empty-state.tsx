import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

interface EmptyStateProps {
  icon: ReactNode
  title: string
  body?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon, title, body, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-10 text-center', className)}>
      <span className="mb-4 inline-flex size-14 items-center justify-center rounded-2xl border border-dashed border-zinc-300 text-zinc-400 dark:border-zinc-700 dark:text-zinc-500 [&_svg]:size-6 [&_svg]:stroke-[1.5]">
        {icon}
      </span>
      <p className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
      {body && <p className="mt-1 max-w-[260px] text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
