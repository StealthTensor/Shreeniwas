import type { LucideIcon } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { cardSurface } from '@/components/ui/card'
import { cn } from '@/lib/cn'
import type { DraftField, JoinDraft } from './form'

export interface SectionProps {
  draft: JoinDraft
  update: (patch: Partial<JoinDraft>) => void
  touch: (field: DraftField) => void
  /** Translated error for a field, or null when it is fine or not yet shown. */
  error: (field: DraftField) => string | null
}

/** One block of the portal's REGISTER form: green icon + green title on a grey band, fields below. */
export function FormSection({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn(cardSurface, 'overflow-hidden')}>
      <h2 id={id} className="flex items-center gap-2.5 border-b border-zinc-200/80 bg-zinc-50 px-4 py-3 text-[15px] font-semibold text-forest-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-forest-500">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-forest-700 text-white">
          <Icon className="size-4" strokeWidth={2} />
        </span>
        <span className="indic-relax">{title}</span>
      </h2>
      <div className="space-y-4 p-4">{children}</div>
    </section>
  )
}
