import { BadgeCheck, HeartHandshake, IdCard, KeyRound, Landmark, Languages, LifeBuoy, Newspaper, ReceiptText, UserRound, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { IconTile } from '@/components/ui/icon-tile'
import { ListGroup, ListRow } from '@/components/ui/list-row'
import { Eyebrow } from '@/components/ui/section'
import { LANGUAGES } from '@/i18n/languages'
import { enter } from '@/lib/motion'
import { useFeed, useInvoices, useTickets } from '@/services/queries'
import { usePrefs } from '@/state/prefs'
import type { Member } from '@/types/domain'

function Icon({ icon: I }: { icon: LucideIcon }) {
  return <IconTile size="sm" icon={<I />} />
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-sm text-zinc-500 tabular-nums dark:text-zinc-400">{children}</span>
}

export function SettingsSection({ title, index, children }: { title: string; index: number; children: ReactNode }) {
  return (
    <motion.section {...enter(index)} className="space-y-2">
      <Eyebrow>{title}</Eyebrow>
      <ListGroup>{children}</ListGroup>
    </motion.section>
  )
}

/** Sub-line placeholder while the member loads, so rows keep their height. */
function Sub({ ready, children }: { ready: boolean; children: ReactNode }) {
  return ready ? <>{children}</> : <span aria-hidden className="skeleton mt-1 block h-3 w-24 rounded-md" />
}

export function MembershipGroup({ member, index }: { member: Member | undefined; index: number }) {
  const { t } = useTranslation('account')
  const done = member?.kycDocuments.filter((d) => d.status === 'verified').length ?? 0
  const total = member?.kycDocuments.length ?? 0
  return (
    <SettingsSection title={t('groups.membership')} index={index}>
      <ListRow to="/app/account/profile" chevron leading={<Icon icon={UserRound} />} title={t('rows.profile')} subtitle={<Sub ready={Boolean(member)}>{member?.phone}</Sub>} />
      <ListRow to="/app/account/id-card" chevron leading={<Icon icon={IdCard} />} title={t('rows.idCard')} subtitle={t('rowSub.idCard')} />
      <ListRow
        to="/app/account/kyc"
        chevron
        leading={<Icon icon={BadgeCheck} />}
        title={t('rows.kyc')}
        subtitle={<Sub ready={Boolean(member)}>{t('rowSub.kyc', { done, total })}</Sub>}
      />
      <ListRow
        to="/app/account/bank"
        chevron
        leading={<Icon icon={Landmark} />}
        title={t('rows.bank')}
        subtitle={<Sub ready={Boolean(member)}>{member && `${member.bank.bankName} · •••• ${member.bank.accountLast4}`}</Sub>}
      />
      <ListRow
        to="/app/account/nominee"
        chevron
        leading={<Icon icon={HeartHandshake} />}
        title={t('rows.nominee')}
        subtitle={<Sub ready={Boolean(member)}>{member && `${member.nominee.name} · ${t(`relation.${member.nominee.relation}`)}`}</Sub>}
      />
      <ListRow to="/app/account/password" chevron leading={<Icon icon={KeyRound} />} title={t('rows.password')} subtitle={t('rowSub.password')} />
      <InvoicesRow />
    </SettingsSection>
  )
}

function InvoicesRow() {
  const { t } = useTranslation('account')
  const { data } = useInvoices()
  return (
    <ListRow
      to="/app/invoices"
      chevron
      leading={<Icon icon={ReceiptText} />}
      title={t('rows.invoices')}
      trailing={data && data.length > 0 ? <Muted>{t('rowSub.invoices', { count: data.length })}</Muted> : undefined}
    />
  )
}

export function PreferencesGroup({ index }: { index: number }) {
  const { t } = useTranslation('account')
  const language = usePrefs((s) => s.language)
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]
  return (
    <SettingsSection title={t('groups.preferences')} index={index}>
      <ListRow
        to="/app/account/language"
        chevron
        leading={<Icon icon={Languages} />}
        title={t('rows.language')}
        trailing={
          <Muted>
            <span lang={current.code}>{current.native}</span>
          </Muted>
        }
      />
    </SettingsSection>
  )
}

export function HelpGroup({ index }: { index: number }) {
  const { t } = useTranslation('account')
  const tickets = useTickets()
  const feed = useFeed()
  const open = tickets.data?.filter((x) => x.status !== 'resolved').length ?? 0
  const now = Date.now()
  const upcoming = feed.data?.filter((x) => x.kind === 'event' && new Date(x.date).getTime() >= now).length ?? 0
  return (
    <SettingsSection title={t('groups.help')} index={index}>
      <ListRow
        to="/app/account/support"
        chevron
        leading={<Icon icon={LifeBuoy} />}
        title={t('rows.support')}
        trailing={open > 0 ? <Badge tone="info" dot size="sm">{t('rowSub.openTickets', { count: open })}</Badge> : undefined}
      />
      <ListRow
        to="/app/account/news"
        chevron
        leading={<Icon icon={Newspaper} />}
        title={t('rows.news')}
        trailing={upcoming > 0 ? <Muted>{t('rowSub.upcoming', { count: upcoming })}</Muted> : undefined}
      />
    </SettingsSection>
  )
}
