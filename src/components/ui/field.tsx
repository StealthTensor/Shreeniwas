import { motion } from 'motion/react'
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/cn'
import { SHAKE } from '@/lib/motion'

interface FieldProps {
  label: string
  hint?: ReactNode
  error?: string | null
  children: (id: string, describedBy: string | undefined) => ReactNode
  className?: string
  optional?: string
  /** Shows the portal's red asterisk after the label. */
  required?: boolean
}

/** Label + control + hint/error. Error shakes once when it appears. */
export function Field({ label, hint, error, children, className, optional, required }: FieldProps) {
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="flex items-baseline justify-between px-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">
        <span>
          {label}
          {required && (
            <span aria-hidden className="text-rose-600 dark:text-rose-400">
              {' *'}
            </span>
          )}
        </span>
        {optional && <span className="text-xs font-normal text-zinc-400">{optional}</span>}
      </label>
      <motion.div key={error ?? 'ok'} animate={error ? SHAKE : undefined}>
        {children(id, hint || error ? hintId : undefined)}
      </motion.div>
      {(error || hint) && (
        <p id={hintId} className={cn('px-1 text-[13px]', error ? 'text-rose-600 dark:text-rose-400' : 'text-zinc-500 dark:text-zinc-400')}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

export const controlCls =
  'h-12 w-full rounded-2xl border border-zinc-200 bg-white px-4 text-[15px] text-zinc-900 placeholder:text-zinc-400 transition-[border-color,box-shadow] duration-150 outline-none focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/[0.06] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-zinc-600 dark:focus:ring-white/[0.06] aria-[invalid=true]:border-rose-400 dark:aria-[invalid=true]:border-rose-500/70'

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  leading?: ReactNode
  trailing?: ReactNode
  invalid?: boolean
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { leading, trailing, invalid, className, ...rest },
  ref,
) {
  return (
    <div className="relative">
      {leading && (
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-zinc-400 [&_svg]:size-[18px]">
          {leading}
        </span>
      )}
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(controlCls, leading ? 'pl-11' : undefined, trailing ? 'pr-12' : undefined, className)}
        {...rest}
      />
      {trailing && <span className="absolute inset-y-0 right-0 flex items-center pr-2">{trailing}</span>}
    </div>
  )
})

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean
}

export function Select({ invalid, className, children, ...rest }: SelectProps) {
  return (
    <div className="relative">
      <select aria-invalid={invalid || undefined} className={cn(controlCls, 'appearance-none pr-10', className)} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-zinc-400" />
    </div>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export function Textarea({ invalid, className, ...rest }: TextareaProps) {
  return <textarea aria-invalid={invalid || undefined} className={cn(controlCls, 'h-auto min-h-28 resize-none py-3 leading-relaxed', className)} {...rest} />
}
