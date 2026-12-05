import { AnimatePresence, motion } from 'motion/react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { Spinner } from './spinner'

type Variant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'danger' | 'success'
type Size = 'sm' | 'md' | 'lg'

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,color,transform,box-shadow] duration-150 ease-out-quint active:scale-[0.97] active:duration-0 disabled:pointer-events-none disabled:active:scale-100'

const variants: Record<Variant, string> = {
  primary:
    'bg-forest-800 text-white hover:bg-forest-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white disabled:bg-zinc-100 disabled:text-zinc-400 dark:disabled:bg-zinc-900 dark:disabled:text-zinc-600',
  brand:
    'bg-brand text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.12)] hover:brightness-110 dark:bg-sprout dark:text-forest-950 dark:hover:brightness-105 disabled:bg-zinc-100 disabled:bg-none disabled:text-zinc-400 disabled:shadow-none dark:disabled:bg-zinc-900 dark:disabled:text-zinc-600',
  secondary:
    'border border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900 disabled:text-zinc-400',
  ghost: 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900 disabled:text-zinc-400',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-400 disabled:bg-zinc-100 disabled:text-zinc-400',
  success: 'bg-emerald-600 text-white dark:bg-emerald-500',
}

const sizes: Record<Size, string> = {
  sm: 'h-9 rounded-xl px-3 text-sm',
  md: 'h-11 rounded-2xl px-4 text-[15px]',
  lg: 'h-14 rounded-2xl px-6 text-base font-semibold',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  block?: boolean
  loading?: boolean
  leading?: ReactNode
  trailing?: ReactNode
}

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', block = false, className?: string): string {
  return cn(base, variants[variant], sizes[size], block && 'w-full', className)
}

export function Button({
  variant = 'primary',
  size = 'md',
  block,
  loading,
  leading,
  trailing,
  className,
  children,
  disabled,
  onClick,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, block, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={(e) => {
        tick()
        onClick?.(e)
      }}
      {...rest}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {loading ? (
          <motion.span
            key="loading"
            className="inline-flex items-center gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <Spinner />
          </motion.span>
        ) : (
          <motion.span
            key="idle"
            className="inline-flex items-center gap-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {leading}
            {children}
            {trailing}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

interface ButtonLinkProps extends LinkProps {
  variant?: Variant
  size?: Size
  block?: boolean
  leading?: ReactNode
  trailing?: ReactNode
}

export function ButtonLink({ variant = 'primary', size = 'md', block, leading, trailing, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass(variant, size, block, typeof className === 'string' ? className : undefined)} {...rest}>
      {leading}
      {children as ReactNode}
      {trailing}
    </Link>
  )
}
