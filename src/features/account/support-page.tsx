import { Inbox, LifeBuoy, Mail, MessageCircle, Phone, Plus, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconTile } from '@/components/ui/icon-tile'
import { ListGroup } from '@/components/ui/list-row'
import { Eyebrow, SectionHeader } from '@/components/ui/section'
import { RowsSkeleton } from '@/components/ui/skeleton'
import { enter } from '@/lib/motion'
import { useTickets } from '@/services/queries'
import type { Ticket } from '@/types/domain'
import { Faq } from './components/faq'
import { LoadError } from '@/components/ui/load-error'
import { TicketRow } from './components/ticket-row'

const CONTACTS: readonly { key: 'call' | 'whatsapp' | 'email'; icon: LucideIcon }[] = [
  { key: 'call', icon: Phone },
  { key: 'whatsapp', icon: MessageCircle },
  { key: 'email', icon: Mail },
]

/** Open tickets first, then most recently touched. */
function ordered(tickets: readonly Ticket[]): Ticket[] {
  return [...tickets].sort((a, b) => Number(a.status === 'resolved') - Number(b.status === 'resolved') || b.updatedAt.localeCompare(a.updatedAt))
}

function Hero() {
  const { t } = useTranslation('account')
  return (
    <Card pad="lg">
      <div className="flex items-start gap-3.5">
        <IconTile icon={<LifeBuoy />} tone="brand" size="lg" />
        <div className="min-w-0 flex-1">
          <p className="indic-relax text-[17px] leading-tight font-semibold tracking-tight">{t('support.heroTitle')}</p>
          <p className="indic-relax mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">{t('support.heroBody')}</p>
        </div>
      </div>
      <ButtonLink to="/app/account/support/new" variant="brand" block className="mt-4" leading={<Plus className="size-[18px]" strokeWidth={2} />}>
        {t('support.newTicket')}
      </ButtonLink>
    </Card>
  )
}

function Tickets() {
  const { t } = useTranslation('account')
  const { data, isPending, isError, refetch } = useTickets()
  const open = data?.filter((x) => x.status !== 'resolved').length ?? 0
  return (
    <>
      <SectionHeader
        title={t('support.yourTickets')}
        trailing={data && data.length > 0 ? <span className="text-sm text-zinc-500 tabular-nums dark:text-zinc-400">{t('support.openCount', { count: open })}</span> : undefined}
      />
      {isPending && <RowsSkeleton rows={3} />}
      {isError && <LoadError onRetry={() => refetch()} />}
      {data && data.length === 0 && (
        <Card>
          <EmptyState icon={<Inbox />} title={t('support.empty')} body={t('support.emptyBody')} />
        </Card>
      )}
      {data && data.length > 0 && (
        <ListGroup>
          {ordered(data).map((tk) => (
            <TicketRow key={tk.id} ticket={tk} />
          ))}
        </ListGroup>
      )}
    </>
  )
}

function Contacts() {
  const { t } = useTranslation('account')
  return (
    <ListGroup>
      {CONTACTS.map(({ key, icon: Icon }) => (
        <div key={key} aria-disabled="true" className="flex min-h-[60px] items-center gap-3 px-4 py-3">
          <IconTile size="sm" icon={<Icon />} className="opacity-60" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] font-medium text-zinc-500 dark:text-zinc-400">{t(`support.contact.${key}.title`)}</p>
            <p className="indic-relax mt-0.5 text-[13px] text-zinc-400 dark:text-zinc-500">{t(`support.contact.${key}.body`)}</p>
          </div>
          <Badge size="sm">{t('support.notInDemo')}</Badge>
        </div>
      ))}
    </ListGroup>
  )
}

export function SupportPage() {
  const { t } = useTranslation('account')
  return (
    <Page>
      <PageHeader title={t('support.title')} backTo="/app/account" large />
      <div className="space-y-7 px-4 pt-2">
        <motion.div {...enter(0)}>
          <Hero />
        </motion.div>
        <motion.section {...enter(1)} className="space-y-3">
          <Tickets />
        </motion.section>
        <motion.section {...enter(2)} className="space-y-2">
          <Eyebrow>{t('support.faqTitle')}</Eyebrow>
          <Faq />
        </motion.section>
        <motion.section {...enter(3)} className="space-y-2">
          <Eyebrow>{t('support.contactTitle')}</Eyebrow>
          <Contacts />
        </motion.section>
      </div>
    </Page>
  )
}
