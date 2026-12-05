import { IndianRupee, LayoutDashboard, Network, ShoppingBag, UserRound, type LucideIcon } from 'lucide-react'
import { LayoutGroup, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { spring } from '@/lib/motion'
import { cartCount, useCart } from '@/state/cart'

const TABS: { to: string; key: string; icon: LucideIcon }[] = [
  { to: '/app/home', key: 'home', icon: LayoutDashboard },
  { to: '/app/team', key: 'team', icon: Network },
  { to: '/app/commission', key: 'wallet', icon: IndianRupee },
  { to: '/app/shop', key: 'shop', icon: ShoppingBag },
  { to: '/app/account', key: 'account', icon: UserRound },
]

export const TAB_ROOTS = TABS.map((t) => t.to)

/** Icon + label tabs (never icon-only — readable for every member). */
export function TabBar() {
  const { t } = useTranslation('common')
  const count = useCart((s) => cartCount(s.lines))
  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-zinc-200/70 bg-white/85 pb-safe backdrop-blur-xl backdrop-saturate-150 dark:border-zinc-800/70 dark:bg-zinc-950/85"
    >
      <LayoutGroup id="tabbar">
        <ul className="grid grid-cols-5">
          {TABS.map(({ to, key, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={() => tick()}
                className={({ isActive }) =>
                  cn(
                    'group flex min-h-16 flex-col items-center justify-start gap-0.5 pt-2 pb-1.5 text-[10.5px] leading-tight font-medium transition-colors',
                    isActive ? 'text-forest-800' : 'text-zinc-500',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative flex h-8 w-14 items-center justify-center">
                      {isActive && (
                        <motion.span layoutId="tab-pill" transition={spring} className="absolute inset-0 rounded-full bg-forest-100" />
                      )}
                      <Icon className="relative size-[22px] transition-transform duration-150 group-active:scale-90" strokeWidth={isActive ? 2 : 1.75} />
                      {key === 'shop' && count > 0 && (
                        <span className="absolute top-0 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-zinc-900 px-1 text-[10px] font-semibold text-white tabular-nums ring-2 ring-white dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-950">
                          {count}
                        </span>
                      )}
                    </span>
                    <span className="indic-relax line-clamp-2 max-w-full px-0.5 text-center">{t(`nav.${key}`)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </LayoutGroup>
    </nav>
  )
}
