import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { formatINR } from '@/lib/format'
import type { Dashboard } from '@/types/domain'

/** "My Commission": every income type since joining, as a plain list (no chart). */
export function CommissionCard({ data }: { data: Dashboard }) {
  const { t } = useTranslation('home')
  const total = data.lifetime.reduce((s, l) => s + l.amount, 0)

  return (
    <section aria-labelledby="commission-title" className="overflow-hidden rounded-3xl border border-forest-100 bg-white">
      <header className="flex items-center justify-between gap-3 bg-brand px-4 py-3 text-white">
        <h2 id="commission-title" className="text-[15px] font-semibold tracking-tight">
          {t('commission.title')}
        </h2>
        <p className="text-xs text-white/80">{t('commission.sub')}</p>
      </header>
      <dl className="divide-y divide-zinc-100 px-4">
        {data.lifetime.map((l) => (
          <div key={l.type} className="flex items-center justify-between gap-3 py-3 text-[15px]">
            <dt className="text-zinc-700">{t(`common:income.${l.type}`)}</dt>
            <dd className="font-medium tabular-nums">{formatINR(l.amount)}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-3 py-3 text-[15px]">
          <dt className="font-semibold">{t('commission.total')}</dt>
          <dd className="font-semibold text-forest-800 tabular-nums">{formatINR(total)}</dd>
        </div>
      </dl>
      <Link
        to="/app/commission/ledger"
        className="flex items-center justify-between border-t border-forest-100 bg-forest-50 px-4 py-3 text-sm font-semibold text-forest-800 transition-colors hover:bg-forest-100"
      >
        {t('commission.ledger')}
        <ChevronRight className="size-4" strokeWidth={2} />
      </Link>
    </section>
  )
}
