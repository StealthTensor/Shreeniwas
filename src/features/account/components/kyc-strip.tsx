import { ChevronRight, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import type { Member } from '@/types/domain'

/** Payout eligibility at a glance. Emerald when payouts flow; amber with an action when they can't. */
export function KycStrip({ member }: { member: Member }) {
  const { t } = useTranslation('account')
  const verified = member.kyc === 'verified'
  const done = member.kycDocuments.filter((d) => d.status === 'verified').length
  const total = member.kycDocuments.length
  const Icon = verified ? ShieldCheck : ShieldAlert

  return (
    <Link
      to="/app/account/kyc"
      onClick={() => tick()}
      className={cn(
        'flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-[13px] transition-[background-color,transform] duration-150 ease-out-quint active:scale-[0.99] active:duration-0',
        verified
          ? 'border-emerald-200/70 bg-emerald-50/60 text-emerald-900 hover:bg-emerald-50 dark:border-emerald-400/15 dark:bg-emerald-400/[0.06] dark:text-emerald-200'
          : 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100/60 dark:border-amber-400/20 dark:bg-amber-400/[0.07] dark:text-amber-200',
      )}
    >
      <Icon className={cn('size-5 shrink-0', verified ? 'text-emerald-600 dark:text-emerald-400' : undefined)} strokeWidth={1.75} />
      <span className="min-w-0 flex-1">
        <span className="indic-relax block font-semibold">{t(`kycStrip.${member.kyc}.title`)}</span>
        <span className="indic-relax block opacity-80">{t(`kycStrip.${member.kyc}.body`, { done, total })}</span>
      </span>
      {verified ? (
        <ChevronRight className="size-4 shrink-0 opacity-50" strokeWidth={2} />
      ) : (
        <span className="shrink-0 font-semibold">{t('kycStrip.action')}</span>
      )}
    </Link>
  )
}
