import { ArrowUpCircle, LifeBuoy, RotateCcw, UserPlus, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { tick } from '@/lib/haptics'

interface QuickAction {
  key: 'join' | 'shop' | 'upgrade' | 'help'
  to: string
  icon: LucideIcon
}

const ACTIONS: readonly QuickAction[] = [
  { key: 'join', to: '/app/team/join', icon: UserPlus },
  { key: 'shop', to: '/app/shop', icon: RotateCcw },
  { key: 'upgrade', to: '/app/upgrade', icon: ArrowUpCircle },
  { key: 'help', to: '/app/account/support', icon: LifeBuoy },
]

/** The four jobs members do most, one tap from Home. */
export function QuickActions() {
  const { t } = useTranslation('home')
  return (
    <nav aria-label={t('quick.label')} className="grid grid-cols-4 gap-2">
      {ACTIONS.map(({ key, to, icon: Icon }) => (
        <Link
          key={key}
          to={to}
          onClick={() => tick()}
          className="group flex flex-col items-center gap-2 rounded-2xl py-2 transition-transform duration-150 ease-out-quint active:scale-[0.95] active:duration-0"
        >
          <span className="inline-flex size-14 items-center justify-center rounded-[20px] border border-zinc-200/80 bg-white text-zinc-800 transition-colors duration-150 group-hover:bg-zinc-50 dark:border-zinc-800/80 dark:bg-zinc-950 dark:text-zinc-200 dark:group-hover:bg-zinc-900">
            <Icon className="size-[22px]" strokeWidth={1.6} />
          </span>
          <span className="indic-relax line-clamp-2 text-center text-xs leading-tight font-medium text-zinc-600 dark:text-zinc-400">{t(`quick.${key}`)}</span>
        </Link>
      ))}
    </nav>
  )
}
