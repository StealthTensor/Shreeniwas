import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'

interface SectionHeaderProps {
  title: ReactNode
  action?: { label: string; to: string }
  trailing?: ReactNode
  className?: string
}

export function SectionHeader({ title, action, trailing, className }: SectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3 px-1', className)}>
      <h2 className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">{title}</h2>
      {action ? (
        <Link
          to={action.to}
          className="-mr-1 inline-flex items-center gap-0.5 rounded-lg px-1 py-0.5 text-sm text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          {action.label}
          <ChevronRight className="size-4" strokeWidth={1.75} />
        </Link>
      ) : (
        trailing
      )}
    </div>
  )
}

/** Small uppercase label for grouping settings-style lists. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn('px-1 text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400', className)}>
      {children}
    </p>
  )
}
