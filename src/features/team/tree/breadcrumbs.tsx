import { ChevronRight, House } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import type { IndexedNode } from './tree-layout'

interface BreadcrumbsProps {
  trail: readonly IndexedNode[]
  onSelect: (memberId: string) => void
}

/** You › Kiran › Rohit — each step back up is one tap. Scrolls to keep the current crumb visible. */
export function Breadcrumbs({ trail, onSelect }: BreadcrumbsProps) {
  const { t } = useTranslation('team')
  const scroller = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' })
  }, [trail.length])

  return (
    <nav aria-label={t('tree.trail')}>
      <ol ref={scroller} className="no-scrollbar -mx-4 flex items-center gap-0.5 overflow-x-auto px-4">
        {trail.map((item, i) => {
          const current = i === trail.length - 1
          const label = i === 0 ? t('tree.you') : (item.node.name.split(/\s+/)[0] ?? item.node.name)
          return (
            <li key={item.node.memberId} className="flex shrink-0 items-center gap-0.5">
              {i > 0 && <ChevronRight aria-hidden className="size-3.5 text-zinc-300 dark:text-zinc-600" strokeWidth={2} />}
              {current ? (
                <span
                  aria-current="page"
                  className="inline-flex h-11 items-center gap-1.5 px-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50"
                >
                  {i === 0 && <House className="size-4" strokeWidth={1.75} />}
                  {label}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    tick()
                    onSelect(item.node.memberId)
                  }}
                  className={cn(
                    'inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100',
                  )}
                >
                  {i === 0 && <House className="size-4" strokeWidth={1.75} />}
                  {label}
                </button>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
