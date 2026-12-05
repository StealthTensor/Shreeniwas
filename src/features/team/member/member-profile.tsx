import { useQuery } from '@tanstack/react-query'
import { Copy } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { RankBadge } from '@/components/domain/rank-badge'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { IconButton } from '@/components/ui/icon-button'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { formatNumber } from '@/lib/format'
import { enter } from '@/lib/motion'
import { api } from '@/services/api'
import { useMember } from '@/services/queries'
import type { DownlineMember } from '@/types/domain'
import { STATUS_TONE } from '../lib/legs'
import { PAYMENT_TONE, paymentOf } from '../lib/purchase'
import { useShareActions } from '../lib/share'
import { VISIBLE_DEPTH } from '../tree/tree-layout'
import { PositionCard } from './position-card'

function Sponsor({ memberId }: { memberId: string }) {
  const { t } = useTranslation('team')
  const { data: me } = useMember()
  const isMe = me?.memberId === memberId
  const lookup = useQuery({ queryKey: ['team', 'lookup', memberId], queryFn: () => api.lookupMember(memberId), enabled: !isMe })
  const name = isMe ? t('member.sponsorYou') : lookup.data?.name
  return (
    <span className="flex flex-col items-end">
      {lookup.isPending && !isMe ? <Skeleton className="h-4 w-24" /> : <span className="font-medium">{name ?? t('member.sponsorUnknown')}</span>}
      <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">{memberId}</span>
    </span>
  )
}

/** Downline member profile: identity, numbers, where they sit, and (demo-disabled) contact. */
export function MemberProfile({ m }: { m: DownlineMember }) {
  const { t } = useTranslation('team')
  const f = useLocaleFormat()
  const { data: me } = useMember()
  const { copy } = useShareActions()
  const selfName = me ? `${me.firstName} ${me.lastName}` : t('tree.you')

  const stats = [
    { key: 'pv', value: formatNumber(m.pv) },
    { key: 'level', value: formatNumber(m.level) },
    { key: 'leg', value: t(`common:side.${m.side}`) },
  ] as const

  const long = { day: 'numeric', month: 'long', year: 'numeric' } as const
  const payment = paymentOf(m)
  const purchase = [
    { key: 'status', value: <Badge tone={PAYMENT_TONE[payment]} dot>{t(`payment.${payment}`)}</Badge> },
    { key: 'joiningPackage', value: <span className="font-medium">{t(`join.packages.${m.packageId}.name`)}</span> },
    { key: 'currentPackage', value: <span className="font-medium">{t(`join.packages.${m.currentPackageId}.name`)}</span> },
    { key: 'doj', value: <span className="font-medium tabular-nums">{f.date(m.joinedAt, long)}</span> },
    {
      key: 'confirmDate',
      value: m.confirmedAt ? (
        <span className="font-medium tabular-nums">{f.date(m.confirmedAt, long)}</span>
      ) : (
        <span className="text-zinc-500 dark:text-zinc-400">{t('member.notConfirmed')}</span>
      ),
    },
  ] as const

  const rows = [
    { key: 'city', value: <span className="font-medium">{m.city}</span> },
    { key: 'sponsor', value: <Sponsor memberId={m.sponsorMemberId} /> },
    { key: 'phone', value: <span className="font-mono font-medium tabular-nums">{m.phoneMasked}</span> },
  ] as const

  return (
    <div className="space-y-5 px-4">
      <motion.section {...enter(0)} className="flex flex-col items-center pt-2 text-center">
        <Avatar name={m.name} hue={m.avatarHue} status={m.status} size="xl" />
        <h2 className="mt-4 text-[24px] leading-tight font-semibold tracking-tight">{m.name}</h2>
        <div className="mt-1 flex items-center gap-0.5">
          <span className="font-mono text-sm text-zinc-500 dark:text-zinc-400">{m.memberId}</span>
          <IconButton size="sm" label={t('member.copyId')} icon={<Copy className="size-3.5" strokeWidth={1.75} />} onClick={() => void copy(m.memberId)} />
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
          <Badge tone={PAYMENT_TONE[payment]} dot>
            {t(`payment.${payment}`)}
          </Badge>
          {m.status === 'inactive' && (
            <Badge tone={STATUS_TONE[m.status]} dot>
              {t(`common:status.${m.status}`)}
            </Badge>
          )}
          <RankBadge rank={m.rank} />
          {m.isDirect && <Badge tone="info">{t('list.direct')}</Badge>}
        </div>
      </motion.section>

      <motion.div {...enter(1)}>
        <Card pad="none" className="grid grid-cols-3 divide-x divide-zinc-100 dark:divide-zinc-900">
          {stats.map((s) => (
            <div key={s.key} className="px-3 py-4 text-center">
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t(`member.stat.${s.key}`)}</p>
              <p className="mt-1.5 text-[20px] leading-none font-semibold tracking-tight tabular-nums">{s.value}</p>
            </div>
          ))}
        </Card>
      </motion.div>

      <motion.section {...enter(2)} aria-labelledby="purchase-title" className="space-y-2">
        <h2 id="purchase-title" className="px-1 text-[15px] font-semibold tracking-tight">
          {t('member.purchaseTitle')}
        </h2>
        <Card pad="none">
          <dl className="divide-y divide-zinc-100 px-4 text-sm dark:divide-zinc-900">
            {purchase.map((r) => (
              <div key={r.key} className="flex min-h-[48px] items-center justify-between gap-4 py-2.5">
                <dt className="text-zinc-500 dark:text-zinc-400">{t(`member.rows.${r.key}`)}</dt>
                <dd className="text-right text-zinc-900 dark:text-zinc-100">{r.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </motion.section>

      <motion.div {...enter(3)}>
        <PositionCard
          member={m}
          self={{ name: selfName, hue: me?.avatarHue ?? 150 }}
          treeHref={m.level <= VISIBLE_DEPTH ? `/app/team/tree?focus=${m.memberId}` : undefined}
        />
      </motion.div>

      <motion.div {...enter(4)}>
        <Card pad="none">
          <dl className="divide-y divide-zinc-100 px-4 text-sm dark:divide-zinc-900">
            {rows.map((r) => (
              <div key={r.key} className="flex min-h-[52px] items-center justify-between gap-4 py-3">
                <dt className="text-zinc-500 dark:text-zinc-400">{t(`member.rows.${r.key}`)}</dt>
                <dd className="text-right text-zinc-900 dark:text-zinc-100">{r.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </motion.div>

    </div>
  )
}
