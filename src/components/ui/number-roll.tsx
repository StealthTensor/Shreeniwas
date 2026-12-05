import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'
import { EASE_OUT } from '@/lib/motion'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const

interface NumberRollProps {
  /** Pre-formatted string, e.g. "₹12,480". Digits roll; everything else is static. */
  value: string
  className?: string
  /** Styles for the currency sign (kokonut: muted, slightly smaller). Commas inherit. */
  symbolClassName?: string
  /** Roll up from zero on first mount. */
  rollIn?: boolean
  hidden?: boolean
}

function DigitColumn({ digit, reduced }: { digit: number; reduced: boolean }) {
  return (
    <span className="relative inline-flex h-[1em] items-start overflow-hidden leading-none" aria-hidden>
      <motion.span
        className="flex flex-col"
        initial={false}
        animate={{ y: `${-digit * 10}%` }}
        transition={reduced ? { duration: 0 } : { duration: 0.38, ease: EASE_OUT }}
      >
        {DIGITS.map((d) => (
          <span key={d} className="h-[1em] leading-none">
            {d}
          </span>
        ))}
      </motion.span>
    </span>
  )
}

/**
 * Rolling digit wheels (kokonut metric card). Columns are keyed from the right so a
 * value gaining a digit slides in on the left instead of re-rolling every column.
 */
export function NumberRoll({ value, className, symbolClassName, rollIn = true, hidden }: NumberRollProps) {
  const reduced = useReducedMotion() ?? false
  const [shown, setShown] = useState(rollIn && !reduced ? value.replace(/\d/g, '0') : value)

  useEffect(() => {
    if (shown === value) return
    const id = requestAnimationFrame(() => setShown(value))
    return () => cancelAnimationFrame(id)
  }, [value, shown])

  if (hidden) {
    return (
      <span className={cn('inline-flex items-baseline tabular-nums', className)} aria-label="Hidden">
        <span className={symbolClassName}>₹</span>
        <span className="tracking-widest">••••••</span>
      </span>
    )
  }

  const chars = shown.split('')
  return (
    <span className={cn('inline-flex items-baseline tabular-nums', className)}>
      <span className="sr-only">{value}</span>
      {chars.map((ch, i) => {
        const keyFromRight = chars.length - i
        return /\d/.test(ch) ? (
          <DigitColumn key={`d${keyFromRight}`} digit={Number(ch)} reduced={reduced} />
        ) : (
          <span key={`s${keyFromRight}${ch}`} aria-hidden className={cn('leading-none', /[,.\s]/.test(ch) ? undefined : symbolClassName)}>
            {ch}
          </span>
        )
      })}
    </span>
  )
}
