import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { IconButton } from '@/components/ui/icon-button'
import { useScrolled } from '@/hooks/use-scrolled'
import { cn } from '@/lib/cn'

interface PageHeaderProps {
  title: string
  /** Where back goes if there's no history (deep link). */
  backTo?: string
  trailing?: ReactNode
  /** Large title below the bar that collapses into the bar on scroll (iOS-style). */
  large?: boolean
  subtitle?: string
}

export function PageHeader({ title, backTo = '/app/home', trailing, large, subtitle }: PageHeaderProps) {
  const { t } = useTranslation('common')
  const navigate = useNavigate()
  const scrolled = useScrolled(large ? 44 : 4)
  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate(backTo, { replace: true }))

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-30 pt-safe transition-[background-color,border-color] duration-200',
          scrolled
            ? 'border-b border-forest-100 bg-canvas/85 backdrop-blur-xl backdrop-saturate-150 dark:border-zinc-800/70 dark:bg-black/80'
            : 'border-b border-transparent',
        )}
      >
        <div className="flex h-14 items-center gap-2 px-2">
          <IconButton label={t('actions.back')} icon={<ArrowLeft className="size-5" strokeWidth={1.75} />} onClick={back} />
          <h1
            className={cn(
              'min-w-0 flex-1 truncate text-[17px] font-semibold tracking-tight transition-opacity duration-200',
              large && !scrolled && 'opacity-0',
            )}
          >
            {title}
          </h1>
          <div className="flex items-center gap-1 pr-1">{trailing}</div>
        </div>
      </header>
      {large && (
        <div className="px-5 pt-1 pb-2">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{title}</h1>
          {subtitle && <p className="indic-relax mt-1 text-[15px] text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
        </div>
      )}
    </>
  )
}
