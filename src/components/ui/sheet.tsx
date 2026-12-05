import type { ReactNode } from 'react'
import { Drawer } from 'vaul'
import { cn } from '@/lib/cn'

interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  hideTitle?: boolean
  children: ReactNode
  footer?: ReactNode
  className?: string
}

/** Bottom sheet (vaul). Constrained to the app column so it lines up on desktop too. */
export function Sheet({ open, onOpenChange, title, description, hideTitle, children, footer, className }: SheetProps) {
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <Drawer.Content
          className={cn(
            'fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-[430px] flex-col rounded-t-[28px] border-t border-zinc-200/80 bg-white outline-none dark:border-zinc-800 dark:bg-zinc-950',
            className,
          )}
        >
          <div className="mx-auto mt-2.5 mb-1 h-1 w-9 shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className={cn('px-5 pt-3 pb-1', hideTitle && 'sr-only')}>
            <Drawer.Title className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</Drawer.Title>
            {description ? (
              <Drawer.Description className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{description}</Drawer.Description>
            ) : (
              <Drawer.Description className="sr-only">{title}</Drawer.Description>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 pt-3 pb-4">{children}</div>
          {footer && <div className="border-t border-zinc-100 px-5 pt-3 pb-[max(env(safe-area-inset-bottom),16px)] dark:border-zinc-900">{footer}</div>}
          {!footer && <div className="pb-[max(env(safe-area-inset-bottom),12px)]" />}
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
