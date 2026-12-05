import { ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'

interface ListRowProps {
  leading?: ReactNode
  title: ReactNode
  subtitle?: ReactNode
  trailing?: ReactNode
  trailingSub?: ReactNode
  chevron?: boolean
  to?: string
  onClick?: () => void
  className?: string
  danger?: boolean
}

const rowCls =
  'group flex min-h-[60px] w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 active:bg-zinc-100 active:duration-0 dark:active:bg-zinc-900'

function Body({ leading, title, subtitle, trailing, trailingSub, chevron, danger }: ListRowProps) {
  return (
    <>
      {leading}
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block truncate text-[15px] leading-snug font-medium',
            danger ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-900 dark:text-zinc-100',
          )}
        >
          {title}
        </span>
        {subtitle && <span className="mt-0.5 block truncate text-[13px] text-zinc-500 dark:text-zinc-400">{subtitle}</span>}
      </span>
      {(trailing || trailingSub) && (
        <span className="flex shrink-0 flex-col items-end gap-0.5 text-right">
          {trailing && <span className="text-[15px]">{trailing}</span>}
          {trailingSub && <span className="text-xs text-zinc-500 dark:text-zinc-400">{trailingSub}</span>}
        </span>
      )}
      {chevron && <ChevronRight className="size-4 shrink-0 text-zinc-300 dark:text-zinc-600" strokeWidth={2} />}
    </>
  )
}

export function ListRow(props: ListRowProps) {
  const { to, onClick, className } = props
  if (to) {
    return (
      <Link to={to} onClick={() => tick()} className={cn(rowCls, className)}>
        <Body {...props} />
      </Link>
    )
  }
  if (onClick) {
    return (
      <button
        type="button"
        onClick={() => {
          tick()
          onClick()
        }}
        className={cn(rowCls, className)}
      >
        <Body {...props} />
      </button>
    )
  }
  return (
    <div className={cn(rowCls, 'active:bg-transparent dark:active:bg-transparent', className)}>
      <Body {...props} />
    </div>
  )
}

/** Hairline-divided group of rows inside a card surface. */
export function ListGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-3xl border border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950',
        '[&>*+*]:border-t [&>*+*]:border-zinc-100 dark:[&>*+*]:border-zinc-900',
        className,
      )}
    >
      {children}
    </div>
  )
}
