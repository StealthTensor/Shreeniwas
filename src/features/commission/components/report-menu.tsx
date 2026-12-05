import { useTranslation } from 'react-i18next'
import { IconTile } from '@/components/ui/icon-tile'
import { ListGroup, ListRow } from '@/components/ui/list-row'
import { SectionHeader } from '@/components/ui/section'
import { formatINR } from '@/lib/format'
import { usePrefs } from '@/state/prefs'
import type { Dashboard } from '@/types/domain'
import { REPORTS } from '../lib/menu'

/** Portal › My Commission submenu on the My Commission tab: six pages, the portal's own names. */
export function CommissionReportMenu({ dashboard }: { dashboard?: Dashboard }) {
  const { t } = useTranslation('commission')
  const hidden = usePrefs((s) => s.balanceHidden)
  const last30 = dashboard ? dashboard.series['30d'].reduce((s, p) => s + p.amount, 0) : null
  const ledgerSub = last30 === null || hidden ? t('menu.ledger.sub') : t('menu.ledger.last30', { amount: formatINR(last30) })

  return (
    <section aria-labelledby="commission-reports" className="space-y-2.5 pt-2">
      <SectionHeader title={<span id="commission-reports">{t('menu.title')}</span>} />
      <ListGroup className="border-forest-100">
        {REPORTS.map((r) => (
          <ListRow
            key={r.key}
            to={r.to}
            leading={<IconTile icon={<r.icon />} tone="brand" />}
            title={<span className="indic-relax block whitespace-normal">{t(`menu.${r.key}.title`)}</span>}
            subtitle={<span className="indic-relax block whitespace-normal">{r.key === 'ledger' ? ledgerSub : t(`menu.${r.key}.sub`)}</span>}
            chevron
          />
        ))}
      </ListGroup>
    </section>
  )
}
