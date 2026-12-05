import { BookText } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconTile } from '@/components/ui/icon-tile'
import { ListGroup, ListRow } from '@/components/ui/list-row'
import { RowsSkeleton } from '@/components/ui/skeleton'
import { formatINR } from '@/lib/format'
import { useCommissionLedger } from '@/services/queries'
import { usePrefs } from '@/state/prefs'
import { usePayoutDate } from './payout-card'

/** Latest payouts, newest first; each opens its View Statement. */
export function RecentPayouts({ limit = 4 }: { limit?: number }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  const hidden = usePrefs((s) => s.balanceHidden)
  const { data, isPending } = useCommissionLedger()

  if (isPending) return <RowsSkeleton rows={limit} />
  if (!data?.length) {
    return (
      <Card>
        <EmptyState icon={<BookText />} title={t('ledger.empty')} />
      </Card>
    )
  }
  return (
    <ListGroup className="border-forest-100">
      {data.slice(0, limit).map((p) => (
        <ListRow
          key={p.id}
          to={`/app/commission/ledger/${p.id}`}
          leading={<IconTile icon={<BookText />} tone="brand" />}
          title={<span className="tabular-nums">{t('payoutNo', { no: p.no })}</span>}
          subtitle={<span className="tabular-nums">{`${date(p.endDate)} · ${t('recent.paid')}`}</span>}
          trailing={<span className="text-[15px] font-semibold text-forest-800 tabular-nums">{hidden ? '₹ ••••' : formatINR(p.netAmount)}</span>}
          chevron
        />
      ))}
    </ListGroup>
  )
}
