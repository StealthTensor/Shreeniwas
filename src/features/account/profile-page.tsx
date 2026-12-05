import { MapPin, MessageSquareText } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { RankBadge } from '@/components/domain/rank-badge'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ListGroup } from '@/components/ui/list-row'
import { Eyebrow } from '@/components/ui/section'
import { RowsSkeleton, Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { formatINR } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useMember } from '@/services/queries'
import type { Member } from '@/types/domain'
import { DetailRow } from './components/detail-row'
import { LoadError } from '@/components/ui/load-error'
import { PhotoPicker } from './components/photo-picker'
import { fullName } from './meta'

const LONG_DATE: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }

function Identity({ member }: { member: Member }) {
  const { t } = useTranslation('account')
  const name = fullName(member)
  return (
    <div className="flex items-center gap-4 px-1">
      <PhotoPicker name={name} hue={member.avatarHue} status={member.status} />
      <div className="min-w-0">
        <p className="truncate text-xl leading-tight font-semibold tracking-tight">{name}</p>
        <p className="mt-1 font-mono text-[13px] text-zinc-500 dark:text-zinc-400">{member.memberId}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <RankBadge rank={member.rank} />
          <Badge tone={member.status === 'active' ? 'positive' : 'warning'} dot>
            {t(`common:status.${member.status}`)}
          </Badge>
        </div>
      </div>
    </div>
  )
}

function Section({ title, index, children }: { title: string; index: number; children: ReactNode }) {
  return (
    <motion.section {...enter(index)} className="space-y-2">
      <Eyebrow>{title}</Eyebrow>
      {children}
    </motion.section>
  )
}

function ProfileBody({ member }: { member: Member }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const { address: a } = member
  return (
    <>
      <motion.div {...enter(0)}>
        <Identity member={member} />
      </motion.div>

      <Section title={t('profile.personal')} index={1}>
        <ListGroup>
          <DetailRow label={t('profile.name')}>{fullName(member)}</DetailRow>
          <DetailRow label={t('profile.phone')}>{member.phone}</DetailRow>
          <DetailRow label={t('profile.email')}>{member.email ?? t('profile.notAdded')}</DetailRow>
          <DetailRow label={t('profile.gender')}>{t(`gender.${member.gender}`)}</DetailRow>
          <DetailRow label={t('profile.dob')}>{f.date(member.dob, LONG_DATE)}</DetailRow>
        </ListGroup>
      </Section>

      <Section title={t('profile.membership')} index={2}>
        <ListGroup>
          <DetailRow label={t('profile.memberId')} mono>
            {member.memberId}
          </DetailRow>
          <DetailRow label={t('profile.joined')}>{f.date(member.joinedAt, LONG_DATE)}</DetailRow>
          <DetailRow label={t('profile.activated')}>{f.date(member.activatedAt, LONG_DATE)}</DetailRow>
          <DetailRow label={t('profile.package')}>
            {t(`package.${member.package.name}`, { defaultValue: member.package.name })}
            <span className="ml-1.5 font-normal text-zinc-500 dark:text-zinc-400">{formatINR(member.package.amount)}</span>
          </DetailRow>
          <DetailRow label={t('profile.sponsor')}>
            <span className="block">{member.sponsor.name}</span>
            <span className="block font-mono text-[13px] font-normal text-zinc-500 dark:text-zinc-400">{member.sponsor.memberId}</span>
          </DetailRow>
          <DetailRow label={t('profile.placement')}>
            <span className="block">{t(`profile.leg.${member.placement.side}`)}</span>
            <span className="block font-mono text-[13px] font-normal text-zinc-500 dark:text-zinc-400">{member.placement.parentMemberId}</span>
          </DetailRow>
        </ListGroup>
      </Section>

      <Section title={t('profile.address')} index={3}>
        <Card className="flex gap-3">
          <span className="mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
            <MapPin className="size-[18px]" strokeWidth={1.75} />
          </span>
          <address className="indic-relax min-w-0 text-[15px] leading-relaxed text-zinc-900 not-italic dark:text-zinc-100">
            {a.line1}
            <br />
            <span className="text-zinc-500 dark:text-zinc-400">{a.landmark}</span>
            <br />
            {a.city}, {a.state} <span className="tabular-nums">{a.pincode}</span>
            <br />
            {a.country}
          </address>
        </Card>
      </Section>

      <motion.div {...enter(4)}>
        <Card inset className="flex flex-col items-start gap-3 p-4">
          <p className="indic-relax text-[13px] text-zinc-600 dark:text-zinc-400">{t('profile.editNote')}</p>
          <ButtonLink to="/app/account/support/new?category=account" variant="secondary" size="sm" leading={<MessageSquareText className="size-4" strokeWidth={1.75} />}>
            {t('profile.editViaSupport')}
          </ButtonLink>
        </Card>
      </motion.div>
    </>
  )
}

export function ProfilePage() {
  const { t } = useTranslation('account')
  const { data: member, isPending, isError, refetch } = useMember()
  return (
    <Page>
      <PageHeader title={t('profile.title')} backTo="/app/account" large />
      <div className="space-y-6 px-4 pt-2">
        {isPending && (
          <>
            <div className="flex items-center gap-4 px-1">
              <Skeleton className="size-20 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-3.5 w-24" />
              </div>
            </div>
            <RowsSkeleton rows={5} />
          </>
        )}
        {isError && <LoadError onRetry={() => refetch()} />}
        {member && <ProfileBody member={member} />}
      </div>
    </Page>
  )
}
