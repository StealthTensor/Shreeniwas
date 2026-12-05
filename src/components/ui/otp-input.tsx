import { motion } from 'motion/react'
import { useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { SHAKE } from '@/lib/motion'

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  length?: number
  error?: boolean
  disabled?: boolean
  label: string
  autoFocus?: boolean
}

/**
 * One real input (so SMS autofill + paste work) under six painted boxes.
 * autocomplete="one-time-code" lets iOS/Android offer the code from the SMS.
 */
export function OtpInput({ value, onChange, onComplete, length = 6, error, disabled, label, autoFocus }: OtpInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  const active = Math.min(value.length, length - 1)

  return (
    <motion.div key={error ? 'err' : 'ok'} animate={error ? SHAKE : undefined} className="relative" onClick={() => inputRef.current?.focus()}>
      <input
        ref={inputRef}
        aria-label={label}
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d*"
        maxLength={length}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, '').slice(0, length)
          onChange(next)
          if (next.length === length) onComplete?.(next)
        }}
        className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
      />
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }} aria-hidden>
        {Array.from({ length }, (_, i) => {
          const ch = value[i]
          const isActive = focused && i === active && value.length < length
          return (
            <div
              key={i}
              className={cn(
                'relative flex h-14 items-center justify-center rounded-2xl border bg-white font-mono text-2xl font-medium tabular-nums transition-[border-color,box-shadow] duration-150 dark:bg-zinc-950',
                error
                  ? 'border-rose-400 text-rose-600 dark:border-rose-500/70 dark:text-rose-400'
                  : isActive
                    ? 'border-zinc-900 ring-4 ring-zinc-900/[0.06] dark:border-zinc-100 dark:ring-white/[0.06]'
                    : ch
                      ? 'border-zinc-300 dark:border-zinc-700'
                      : 'border-zinc-200 dark:border-zinc-800',
              )}
            >
              {ch ? (
                <motion.span initial={{ y: -14, opacity: 0, filter: 'blur(2px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} transition={{ type: 'spring', stiffness: 520, damping: 30, mass: 0.8 }}>
                  {ch}
                </motion.span>
              ) : (
                isActive && <span className="h-6 w-[2px] animate-pulse rounded-full bg-zinc-900 dark:bg-zinc-100" />
              )}
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
