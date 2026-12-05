import { cn } from '@/lib/cn'
import { formatINR } from '@/lib/format'

interface MoneyProps {
  amount: number
  /** credit shows +emerald, debit shows − in ink. Omit for plain. */
  direction?: 'credit' | 'debit'
  decimals?: boolean
  className?: string
  muted?: boolean
}

/** Money with semantic sign. Out-flows stay neutral ink — red is reserved for failures. */
export function Money({ amount, direction, decimals, className, muted }: MoneyProps) {
  const text = formatINR(Math.abs(amount), { decimals })
  const sign = direction === 'credit' ? '+' : direction === 'debit' ? '−' : ''
  return (
    <span
      className={cn(
        'font-medium whitespace-nowrap tabular-nums',
        direction === 'credit' && 'text-emerald-600 dark:text-emerald-400',
        direction !== 'credit' && (muted ? 'text-zinc-500 dark:text-zinc-400' : 'text-zinc-900 dark:text-zinc-100'),
        className,
      )}
    >
      {sign}
      {text}
    </span>
  )
}
