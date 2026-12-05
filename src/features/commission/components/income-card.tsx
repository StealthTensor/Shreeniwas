import { BookText, CalendarClock, Eye, EyeOff, Landmark } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Guilloche } from '@/components/brand/guilloche'
import { NumberRoll } from '@/components/ui/number-roll'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatINR } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { useMember } from '@/services/queries'
import { usePrefs } from '@/state/prefs'
import type { Dashboard } from '@/types/domain'

const sum = (xs: readonly { amount: number }[]) => xs.reduce((s, p) => s + p.amount, 0)

const actionCls =
  'inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl px-2 text-[15px] font-medium transition-[background-color,transform] duration-150 ease-out-quint active:scale-[0.97] active:duration-0'

/**
 * Signature surface: what the member has earned. There is no e-wallet; every daily payout goes
 * straight to the member's bank, so the card shows income received and the next bank payout.
 */
export function IncomeCard({ data }: { data: Dashboard }) {
  const { t } = useTranslation('commission')
  const f = useLocaleFormat()
  const { data: member } = useMember()
  const hidden = usePrefs((s) => s.balanceHidden)
  const toggle = usePrefs((s) => s.toggleBalance)
  const last30 = sum(data.series['30d'])

  return (
    <section aria-label={t('income.label')} className="surface-brand relative isolate overflow-hidden rounded-[28px] p-5 text-white">
      <Guilloche className="-top-28 -right-24 size-[300px] text-white/[0.09]" />

      <div className="flex items-center justify-between">
        <p className="text-[13px] font-medium tracking-wide text-white/75">{t('income.label')}</p>
        <button
          type="button"
          onClick={() => {
            tick()
            toggle()
          }}
          aria-label={hidden ? t('income.show') : t('income.hide')}
          aria-pressed={hidden}
          className="-mr-2 inline-flex size-9 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          {hidden ? <EyeOff className="size-[18px]" strokeWidth={1.75} /> : <Eye className="size-[18px]" strokeWidth={1.75} />}
        </button>
      </div>

      <NumberRoll
        value={formatINR(data.totalEarned)}
        hidden={hidden}
        className="mt-1 text-[40px] leading-none font-semibold tracking-[-0.03em]"
        symbolClassName="mr-1 text-[26px] font-medium text-white/55"
      />

      <p className="mt-3 text-[13px] text-white/75">
        {hidden ? t('income.hiddenHint') : `${t('income.since')} · ${t('income.last30', { amount: formatINR(last30) })}`}
      </p>

      <div className="mt-5 flex gap-2.5">
        <Link to="/app/commission/ledger" onClick={() => tick()} className={cn(actionCls, 'bg-white text-forest-800 shadow-[0_1px_2px_rgb(0_0_0/0.12)] hover:bg-forest-50')}>
          <BookText className="size-[18px] shrink-0" strokeWidth={2} />
          <span className="truncate">{t('income.ledger')}</span>
        </Link>
        <Link to="/app/account/bank" onClick={() => tick()} className={cn(actionCls, 'bg-white/12 text-white ring-1 ring-white/20 ring-inset hover:bg-white/18')}>
          <Landmark className="size-[18px] shrink-0" strokeWidth={2} />
          <span className="truncate">{t('income.bank')}</span>
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-white/12 pt-3.5 text-[13px] text-white/75">
        <CalendarClock className="size-4 shrink-0" strokeWidth={1.75} />
        <span className="min-w-0 truncate">
          {t('income.nextPayout', {
            date: f.date(data.nextPayoutDate, { weekday: 'short', day: 'numeric', month: 'short' }),
            last4: member?.bank.accountLast4 ?? '····',
          })}
        </span>
        <span className="ml-auto shrink-0 font-semibold text-white tabular-nums">{hidden ? '₹ ••••' : formatINR(data.pendingPayout)}</span>
      </div>
    </section>
  )
}

export function IncomeCardSkeleton() {
  return (
    <div className="surface-brand rounded-[28px] p-5">
      <div className="h-4 w-28 rounded-md bg-white/10" />
      <div className="mt-3 h-10 w-48 rounded-lg bg-white/10" />
      <div className="mt-3 h-5 w-40 rounded-md bg-white/10" />
      <div className="mt-5 flex gap-2.5">
        <Skeleton className="h-11 flex-1 rounded-2xl opacity-20" />
        <Skeleton className="h-11 flex-1 rounded-2xl opacity-20" />
      </div>
    </div>
  )
}
