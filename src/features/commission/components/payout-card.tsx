import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { Payout } from '@/data/commission'
import { useLocaleFormat } from '@/hooks/use-locale'
import { formatINR } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { Cell } from './cells'

export function usePayoutDate() {
  const f = useLocaleFormat()
  return (iso: string) => f.date(iso, { day: 'numeric', month: 'short', year: 'numeric' })
}

/** One Commission Ledger row as a phone card. Every portal column is here; the whole card opens the statement. */
export function PayoutCard({ payout, srNo }: { payout: Payout; srNo: number }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  return (
    <Link
      to={`/app/commission/ledger/${payout.id}`}
      onClick={() => tick()}
      className="block overflow-hidden rounded-3xl border border-forest-100 bg-white transition-transform duration-150 ease-out-quint active:scale-[0.99] active:duration-0"
    >
      <div className="flex items-start gap-3 px-4 pt-3.5 pb-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-zinc-500 tabular-nums">{t('ledger.srNo', { n: srNo })}</p>
          <p className="mt-0.5 text-[16px] leading-snug font-semibold tracking-tight text-zinc-900 tabular-nums">{t('payoutNo', { no: payout.no })}</p>
          <p className="indic-relax truncate text-[13px] text-zinc-500">({t(`remark.${payout.kind}`)})</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="indic-relax text-[11px] font-medium text-zinc-500">{t('cols.net')}</p>
          <p className="mt-0.5 text-[18px] leading-snug font-semibold tracking-tight text-forest-800 tabular-nums">{formatINR(payout.netAmount)}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-forest-100 px-4 py-3">
        <Cell label={t('cols.startDate')}>{date(payout.startDate)}</Cell>
        <Cell label={t('cols.endDate')}>{date(payout.endDate)}</Cell>
        <Cell label={t('cols.totalIncome')}>{formatINR(payout.totalIncome)}</Cell>
        <Cell label={t('cols.totalDeduction')}>{formatINR(payout.totalDeduction)}</Cell>
        <Cell label={t('cols.bf')}>{formatINR(payout.bfAmount)}</Cell>
        <Cell label={t('cols.cf')}>{formatINR(payout.cfAmount)}</Cell>
      </dl>
      <div className="flex items-center justify-between border-t border-forest-100 bg-forest-50 px-4 py-2.5 text-sm font-semibold text-forest-800">
        {t('cols.viewStatement')}
        <ChevronRight className="size-4" strokeWidth={2} />
      </div>
    </Link>
  )
}
