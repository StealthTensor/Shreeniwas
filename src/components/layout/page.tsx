import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { EASE_OUT } from '@/lib/motion'

interface PageProps {
  children: ReactNode
  /** Tab roots reserve space for the tab bar; pushed pages reserve space for a bottom CTA if any. */
  tabs?: boolean
  className?: string
}

export function Page({ children, tabs, className }: PageProps) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: EASE_OUT }}
      className={cn('min-h-dvh', tabs ? 'pb-[calc(88px+env(safe-area-inset-bottom))]' : 'pb-10', className)}
    >
      {children}
    </motion.main>
  )
}

/** Sticky bottom action bar for pushed pages (Checkout, Join). */
export function BottomBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-zinc-200/70 bg-canvas/90 px-4 pt-3 pb-[max(env(safe-area-inset-bottom),14px)] backdrop-blur-xl dark:border-zinc-800/70 dark:bg-black/85',
        className,
      )}
    >
      {children}
    </div>
  )
}
