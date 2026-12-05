import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { IconTile } from '@/components/ui/icon-tile'
import { ListRow } from '@/components/ui/list-row'
import { useLocaleFormat } from '@/hooks/use-locale'
import type { Ticket } from '@/types/domain'
import { CATEGORY_ICON, TICKET_STATUS_TONE } from '../meta'

/** Subject first, then the facts a member scans for: ID and last reply. The icon carries the category. */
export function TicketRow({ ticket }: { ticket: Ticket }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const Icon = CATEGORY_ICON[ticket.category]
  return (
    <ListRow
      to={`/app/account/support/${ticket.id}`}
      leading={<IconTile icon={<Icon />} />}
      title={ticket.subject}
      subtitle={
        <span className="tabular-nums">
          <span className="font-mono text-xs">{ticket.id}</span>
          <span className="sr-only"> · {t(`category.${ticket.category}.label`)}</span> · {f.relative(ticket.updatedAt)}
        </span>
      }
      trailing={
        <Badge tone={TICKET_STATUS_TONE[ticket.status]} size="sm" dot>
          {t(`ticketStatus.${ticket.status}`)}
        </Badge>
      }
    />
  )
}
