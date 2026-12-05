import { ChevronRight, FileText } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card, CardLink } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { formatINR } from '@/lib/format'
import { EASE_OUT } from '@/lib/motion'
import { useInvoices } from '@/services/queries'
import type { Invoice } from '@/types/domain'

function InvoiceCard({ invoice }: { invoice: Invoice }) {
  const { t } = useTranslation('invoice')
  const f = useLocaleFormat()
  const short = { day: 'numeric', month: 'short', year: 'numeric' } as const
  const fields = [
    { key: 'orderNo', value: <span className="font-mono">{invoice.orderId}</span> },
    { key: 'orderDate', value: f.date(invoice.orderDate, short) },
    { key: 'invoiceDate', value: f.date(invoice.date, short) },
  ] as const
  return (
    <CardLink to={`/app/invoices/${invoice.orderId}`} aria-label={t('list.aria', { number: invoice.number, amount: formatINR(invoice.total) })}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">{t('fields.invoiceNo')}</p>
          <p className="mt-0.5 truncate font-mono text-[15px] font-medium tracking-tight text-zinc-900">{invoice.number}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <p className="text-[17px] leading-tight font-semibold tracking-tight tabular-nums">{formatINR(invoice.total)}</p>
          <ChevronRight className="-mr-1 size-4 text-zinc-300" strokeWidth={2} />
        </div>
      </div>
      <dl className="mt-3.5 grid grid-cols-3 gap-3 border-t border-zinc-100 pt-3">
        {fields.map((x) => (
          <div key={x.key} className="min-w-0">
            <dt className="truncate text-[11px] text-zinc-500">{t(`fields.${x.key}`)}</dt>
            <dd className="mt-0.5 truncate text-[13px] font-medium text-zinc-900 tabular-nums">{x.value}</dd>
          </div>
        ))}
      </dl>
    </CardLink>
  )
}

/** Portal › My Account › Invoices: one GST invoice per shipped or delivered order. */
export function InvoicesPage() {
  const { t } = useTranslation('invoice')
  const { data, isPending, isError, refetch } = useInvoices()

  return (
    <Page>
      <PageHeader title={t('list.title')} backTo="/app/account" large subtitle={t('list.subtitle')} />
      <div className="space-y-3 px-4 pt-2">
        {isPending && Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-[128px] rounded-3xl" />)}

        {isError && !data && (
          <Card>
            <EmptyState
              icon={<FileText />}
              title={t('common:errors.loadFailed')}
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch()}>
                  {t('common:actions.retry')}
                </Button>
              }
            />
          </Card>
        )}

        {data && data.length === 0 && (
          <Card>
            <EmptyState
              icon={<FileText />}
              title={t('list.empty')}
              body={t('list.emptyBody')}
              action={
                <ButtonLink to="/app/orders" variant="secondary" size="sm">
                  {t('list.toOrders')}
                </ButtonLink>
              }
            />
          </Card>
        )}

        {data && data.length > 0 && (
          <ul className="space-y-3">
            {data.map((inv, i) => (
              <motion.li key={inv.number} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE_OUT, delay: Math.min(i, 6) * 0.03 }}>
                <InvoiceCard invoice={inv} />
              </motion.li>
            ))}
          </ul>
        )}

        {data && data.length > 0 && <p className="indic-relax px-1 pt-1 text-[13px] text-zinc-500">{t('list.note')}</p>}
      </div>
    </Page>
  )
}
