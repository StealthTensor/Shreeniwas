import {
  ArrowUpCircle,
  ChevronDown,
  IndianRupee,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  Network,
  Newspaper,
  ShoppingBag,
  UserPlus,
  UserRound,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router'
import { Drawer } from 'vaul'
import { BrandLogo } from '@/components/brand/logo'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'

interface Item {
  label: string
  to: string
}
interface Entry {
  label: string
  icon: LucideIcon
  to?: string
  children?: Item[]
}

/** The portal's left sidebar, same order and names, so website members find everything where they expect it. */
function useEntries(): Entry[] {
  const { t } = useTranslation('common')
  return [
    { label: t('nav.home'), icon: LayoutDashboard, to: '/app/home' },
    { label: t('menu.signUp'), icon: UserPlus, to: '/app/team/join' },
    {
      label: t('nav.account'),
      icon: UserRound,
      children: [
        { label: t('menu.memberInfo'), to: '/app/account/profile' },
        { label: t('menu.idCard'), to: '/app/account/id-card' },
        { label: t('menu.kyc'), to: '/app/account/kyc' },
        { label: t('menu.password'), to: '/app/account/password' },
        { label: t('menu.orders'), to: '/app/orders' },
        { label: t('menu.invoices'), to: '/app/invoices' },
      ],
    },
    {
      label: t('nav.team'),
      icon: Network,
      children: [
        { label: t('menu.treeView'), to: '/app/team/tree' },
        { label: t('menu.myDownline'), to: '/app/team' },
        { label: t('menu.generation'), to: '/app/team/generation' },
      ],
    },
    {
      label: t('nav.wallet'),
      icon: IndianRupee,
      children: [
        { label: t('menu.ledger'), to: '/app/commission/ledger' },
        { label: t('menu.tds'), to: '/app/commission/tds' },
        { label: t('menu.offers'), to: '/app/commission/offers' },
        { label: t('menu.matching'), to: '/app/commission/matching' },
        { label: t('menu.funds'), to: '/app/commission/funds' },
        { label: t('menu.carry'), to: '/app/commission/carry-forward' },
      ],
    },
    { label: t('menu.upgrade'), icon: ArrowUpCircle, to: '/app/upgrade' },
    { label: t('menu.tickets'), icon: LifeBuoy, to: '/app/account/support' },
    { label: t('menu.news'), icon: Newspaper, to: '/app/account/news' },
    { label: t('nav.shop'), icon: ShoppingBag, to: '/app/shop' },
  ]
}

const rowCls = 'flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors'

function EntryRow({ entry, path, close }: { entry: Entry; path: string; close: () => void }) {
  const Icon = entry.icon
  const icon = (
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-forest-50 text-forest-700">
      <Icon className="size-[18px]" strokeWidth={1.75} />
    </span>
  )
  if (entry.to) {
    const active = path === entry.to
    return (
      <Link to={entry.to} onClick={close} aria-current={active ? 'page' : undefined} className={cn(rowCls, active ? 'bg-forest-100 text-forest-900' : 'text-zinc-800 hover:bg-forest-50')}>
        {icon}
        {entry.label}
      </Link>
    )
  }
  const open = entry.children?.some((c) => path === c.to) ?? false
  return (
    <details open={open} className="group">
      <summary className={cn(rowCls, 'cursor-pointer list-none text-zinc-800 hover:bg-forest-50 [&::-webkit-details-marker]:hidden')}>
        {icon}
        <span className="flex-1">{entry.label}</span>
        <ChevronDown className="size-4 text-zinc-400 transition-transform group-open:rotate-180" strokeWidth={2} />
      </summary>
      <ul className="mt-0.5 mb-1 ml-[26px] border-l border-forest-100 pl-4">
        {entry.children?.map((c) => {
          const active = path === c.to
          return (
            <li key={c.to}>
              <Link
                to={c.to}
                onClick={close}
                aria-current={active ? 'page' : undefined}
                className={cn('flex min-h-11 items-center rounded-lg px-3 text-[14px] transition-colors', active ? 'bg-forest-100 font-semibold text-forest-900' : 'text-zinc-600 hover:bg-forest-50 hover:text-zinc-900')}
              >
                {c.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </details>
  )
}

/** ☰ button + left drawer with the full portal menu. */
export function PortalMenu() {
  const { t } = useTranslation('common')
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const entries = useEntries()
  const close = () => setOpen(false)

  return (
    <Drawer.Root open={open} onOpenChange={setOpen} direction="left">
      <Drawer.Trigger
        aria-label={t('menu.open')}
        onClick={() => tick()}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-800 transition-colors hover:bg-forest-50"
      >
        <Menu className="size-5" strokeWidth={1.75} />
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40" />
        <Drawer.Content className="fixed inset-y-0 left-0 z-50 flex w-[84%] max-w-[340px] flex-col bg-white outline-none">
          <div className="border-b border-forest-100 px-5 pt-[max(env(safe-area-inset-top),18px)] pb-4">
            <BrandLogo className="w-[140px]" />
            <Drawer.Title className="sr-only">{t('menu.title')}</Drawer.Title>
            <Drawer.Description className="sr-only">{t('menu.title')}</Drawer.Description>
          </div>
          <nav aria-label={t('menu.title')} className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-3 pb-[max(env(safe-area-inset-bottom),16px)]">
            {entries.map((e) => (
              <EntryRow key={e.label} entry={e} path={pathname} close={close} />
            ))}
          </nav>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
