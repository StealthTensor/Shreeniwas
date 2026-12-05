import { ArrowUpCircle, Bell, CheckCheck, IndianRupee, Package, PartyPopper, UserRoundPen, Users, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { PageHeader } from '@/components/layout/page-header'
import { Page } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconTile } from '@/components/ui/icon-tile'
import { ListGroup } from '@/components/ui/list-row'
import { Eyebrow } from '@/components/ui/section'
import { RowsSkeleton } from '@/components/ui/skeleton'
import type { Tone } from '@/components/ui/badge'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { enter } from '@/lib/motion'
import { useMarkNotificationsRead, useNotifications } from '@/services/queries'
import type { AppNotification, NotificationKind } from '@/types/domain'

const KIND: Record<NotificationKind, { icon: LucideIcon; tone: Tone }> = {
  payout: { icon: IndianRupee, tone: 'positive' },
  account: { icon: UserRoundPen, tone: 'neutral' },
  order: { icon: Package, tone: 'info' },
  upgrade: { icon: ArrowUpCircle, tone: 'brand' },
  welcome: { icon: PartyPopper, tone: 'warning' },
  team: { icon: Users, tone: 'info' },
}

const AMOUNT_KEYS = new Set(['amount', 'oldAmount', 'newAmount'])

/** Params arrive raw from the API; format them for the reader's language here. */
function formatParams(params: AppNotification['params'], t: TFunction, date: (iso: string) => string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(params ?? {})) {
    if (AMOUNT_KEYS.has(k) && typeof v === 'number') out[k] = formatINR(v)
    else if (k === 'pv' && typeof v === 'number') out[k] = formatNumber(v)
    else if (k === 'date' && typeof v === 'string') out[k] = date(v)
    else if (k === 'package' && typeof v === 'string') out[k] = t(`account:package.${v}`)
    else if (k === 'side' && (v === 'left' || v === 'right')) out[k] = t(`common:side.${v}`).toLowerCase()
    else out[k] = String(v)
  }
  return out
}

function NotificationRow({ n }: { n: AppNotification }) {
  const { t } = useTranslation('notifications')
  const f = useLocaleFormat()
  const navigate = useNavigate()
  const { icon: Icon, tone } = KIND[n.kind]
  const params = formatParams(n.params, t, (iso) => f.date(iso, { day: '2-digit', month: '2-digit', year: 'numeric' }))
  return (
    <button
      type="button"
      onClick={() => {
        tick()
        if (n.href) navigate(n.href)
      }}
      className="flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors duration-150 active:bg-zinc-100 active:duration-0 dark:active:bg-zinc-900"
    >
      <IconTile icon={<Icon />} tone={tone} />
      <span className="min-w-0 flex-1">
        <span className={cn('indic-relax block text-[15px] leading-snug', n.read ? 'font-medium text-zinc-800 dark:text-zinc-200' : 'font-semibold text-zinc-900 dark:text-zinc-50')}>
          {t(`items.${n.key}.title`, params)}
        </span>
        <span className="indic-relax mt-1 block text-[13px] leading-snug text-zinc-600 dark:text-zinc-400">{t(`items.${n.key}.body`, params)}</span>
        <span className="mt-1.5 block text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          {f.date(n.createdAt, { day: '2-digit', month: '2-digit', year: 'numeric' })} · {f.time(n.createdAt)}
        </span>
      </span>
      <AnimatePresence initial={false}>
        {!n.read && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            aria-hidden
            className="mt-2 size-2 shrink-0 rounded-full bg-sky-500"
          />
        )}
      </AnimatePresence>
    </button>
  )
}

function Group({ title, items, index }: { title: string; items: AppNotification[]; index: number }) {
  if (!items.length) return null
  return (
    <motion.section {...enter(index)} className="space-y-2">
      <Eyebrow>{title}</Eyebrow>
      <ListGroup>
        {items.map((n) => (
          <NotificationRow key={n.id} n={n} />
        ))}
      </ListGroup>
    </motion.section>
  )
}

export function NotificationsPage() {
  const { t } = useTranslation('notifications')
  const { data, isPending, isError, refetch } = useNotifications()
  const markRead = useMarkNotificationsRead()
  const fresh = data?.filter((n) => !n.read) ?? []
  const earlier = data?.filter((n) => n.read) ?? []

  const markAll = () =>
    markRead.mutate(undefined, {
      // Success feedback is the dots disappearing; only failures need words.
      onError: () => toast.error(t('common:errors.genericTitle')),
    })

  return (
    <Page>
      <PageHeader
        title={t('title')}
        large
        trailing={
          fresh.length > 0 && (
            <Button variant="ghost" size="sm" onClick={markAll} loading={markRead.isPending} leading={<CheckCheck className="size-4" strokeWidth={1.75} />}>
              {t('markAll')}
            </Button>
          )
        }
      />
      <div className="space-y-6 px-4 pt-2">
        {isPending && <RowsSkeleton rows={6} />}
        {isError && (
          <Card>
            <EmptyState
              icon={<Bell />}
              title={t('common:errors.loadFailed')}
              action={<Button variant="secondary" size="sm" onClick={() => refetch()}>{t('common:actions.retry')}</Button>}
            />
          </Card>
        )}
        {data && data.length === 0 && (
          <Card>
            <EmptyState icon={<Bell />} title={t('empty')} body={t('emptyBody')} />
          </Card>
        )}
        <Group title={t('groups.new')} items={fresh} index={0} />
        <Group title={t('groups.earlier')} items={earlier} index={1} />
      </div>
    </Page>
  )
}
