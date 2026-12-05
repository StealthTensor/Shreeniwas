import { Check, Copy, Landmark, Lock, PencilLine } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { cardSurface } from '@/components/ui/card'
import { IconButton } from '@/components/ui/icon-button'
import { ListGroup } from '@/components/ui/list-row'
import { Eyebrow } from '@/components/ui/section'
import { RowsSkeleton, Skeleton } from '@/components/ui/skeleton'
import { PAYOUT } from '@/data/catalog'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { enter } from '@/lib/motion'
import { useDashboard, useMember } from '@/services/queries'
import type { BankAccount } from '@/types/domain'
import { DetailRow } from './components/detail-row'
import { LoadError } from '@/components/ui/load-error'
import { Guilloche } from '@/components/brand/guilloche'
import { useCopy } from './components/use-copy'

const pct = (rate: number) => `${Math.round(rate * 100)}%`

function BankCard({ bank }: { bank: BankAccount }) {
  const { t } = useTranslation('account')
  const { copied, copy } = useCopy()
  return (
    <section aria-label={t('bank.cardLabel')} className={cn(cardSurface, 'relative isolate overflow-hidden p-5')}>
      <Guilloche className="-top-28 -right-28 size-[280px] text-zinc-900/[0.05] dark:text-white/[0.05]" />
      <div className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 items-center gap-3">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-forest-700 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <Landmark className="size-5" strokeWidth={1.75} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-semibold tracking-tight">{bank.bankName}</span>
            <span className="block text-xs text-zinc-500 dark:text-zinc-400">{t('bank.savings')}</span>
          </span>
        </span>
        <Badge tone={bank.verified ? 'positive' : 'warning'} dot>
          {t(bank.verified ? 'bank.verified' : 'bank.unverified')}
        </Badge>
      </div>

      <p className="mt-6 text-xs text-zinc-500 dark:text-zinc-400">{t('bank.account')}</p>
      <p className="mt-1 font-mono text-[22px] font-medium tracking-[0.14em] text-zinc-900 dark:text-zinc-50" aria-label={t('bank.accountEnding', { last4: bank.accountLast4 })}>
        <span className="text-zinc-300 dark:text-zinc-600">•••• •••• </span>
        {bank.accountLast4}
      </p>

      <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-zinc-100 pt-4 dark:border-zinc-900">
        <div className="min-w-0">
          <dt className="text-xs text-zinc-500 dark:text-zinc-400">{t('bank.holder')}</dt>
          <dd className="mt-1 truncate text-sm font-medium tracking-wide">{bank.holder}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-zinc-500 dark:text-zinc-400">{t('bank.ifsc')}</dt>
          <dd className="-my-2 flex items-center">
            <span className="font-mono text-sm font-medium tracking-wide">{bank.ifsc}</span>
            <IconButton
              label={t('bank.copyIfsc')}
              size="md"
              className="ml-0.5 text-zinc-400 dark:text-zinc-500"
              icon={copied ? <Check className="size-4 text-emerald-600 dark:text-emerald-400" strokeWidth={2.25} /> : <Copy className="size-4" strokeWidth={1.75} />}
              onClick={() => void copy(bank.ifsc, t('bank.ifscCopied'))}
            />
          </dd>
        </div>
      </dl>
    </section>
  )
}

function PayoutRules() {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const { data: dashboard } = useDashboard()
  return (
    <ListGroup>
      <DetailRow label={t('bank.schedule')}>{t('bank.scheduleValue')}</DetailRow>
      <DetailRow label={t('bank.next')}>
        {dashboard ? f.date(dashboard.nextPayoutDate, { weekday: 'short', day: 'numeric', month: 'short' }) : <span aria-hidden className="skeleton ml-auto block h-4 w-20 rounded-md" />}
      </DetailRow>
      <DetailRow label={t('bank.deductions')}>{t('bank.deductionsValue', { tds: pct(PAYOUT.tdsRate), admin: pct(PAYOUT.adminRate) })}</DetailRow>
      <DetailRow label={t('bank.credit')}>{t('bank.creditValue')}</DetailRow>
    </ListGroup>
  )
}

export function BankPage() {
  const { t } = useTranslation('account')
  const { data: member, isPending, isError, refetch } = useMember()
  return (
    <Page>
      <PageHeader title={t('bank.title')} backTo="/app/account" large />
      <div className="space-y-6 px-4 pt-2">
        {isPending && (
          <>
            <Skeleton className="h-[224px] rounded-3xl" />
            <RowsSkeleton rows={4} />
          </>
        )}
        {isError && <LoadError onRetry={() => refetch()} />}
        {member && (
          <>
            <motion.div {...enter(0)}>
              <BankCard bank={member.bank} />
            </motion.div>

            <motion.section {...enter(1)} className="space-y-2">
              <Eyebrow>{t('bank.payouts')}</Eyebrow>
              <PayoutRules />
            </motion.section>

            <motion.div {...enter(2)} className="space-y-3">
              <ButtonLink to="/app/account/support/new?category=account" variant="secondary" size="lg" block leading={<PencilLine className="size-[18px]" strokeWidth={1.75} />}>
                {t('bank.change')}
              </ButtonLink>
              <p className="indic-relax flex items-start gap-2 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
                <Lock className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
                {t('bank.changeNote')}
              </p>
            </motion.div>
          </>
        )}
      </div>
    </Page>
  )
}
