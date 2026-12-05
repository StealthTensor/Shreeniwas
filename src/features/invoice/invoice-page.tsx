import { FileClock, FileX, Printer, ReceiptText } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { toast } from 'sonner'
import { BottomBar, Page } from '@/components/layout/page'
import { PrintCopy } from '@/components/layout/print-copy'
import { PageHeader } from '@/components/layout/page-header'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconButton } from '@/components/ui/icon-button'
import { Skeleton } from '@/components/ui/skeleton'
import { enter } from '@/lib/motion'
import { printPage } from '@/lib/print'
import { useInvoice, useOrder } from '@/services/queries'
import type { Invoice } from '@/types/domain'
import { InvoiceDocument } from './components/invoice-document'

export function InvoicePage() {
  const { t } = useTranslation('invoice')
  const onPrint = (inv: Invoice) => printPage(inv.number).catch(() => toast.error(t('common:errors.genericTitle')))
  const { orderId = '' } = useParams()
  const { data: invoice, isPending, isError, refetch } = useInvoice(orderId)
  // Tells "not raised yet" (order exists, still placed) apart from a wrong link.
  const order = useOrder(orderId)
  const missing = !isPending && !isError && !invoice

  return (
    <Page className={invoice ? 'pb-32' : undefined}>
      <PageHeader
        title={invoice?.number ?? t('doc.title')}
        backTo="/app/invoices"
        trailing={invoice && <IconButton label={t('actions.print')} icon={<Printer className="size-5" strokeWidth={1.75} />} onClick={() => onPrint(invoice)} />}
      />

      <div className="px-4 pt-2">
        {isPending && <Skeleton className="h-[640px] rounded-3xl" />}

        {isError && (
          <Card>
            <EmptyState
              icon={<ReceiptText />}
              title={t('common:errors.loadFailed')}
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch()}>
                  {t('common:actions.retry')}
                </Button>
              }
            />
          </Card>
        )}

        {missing && order.data && (
          <Card>
            <EmptyState
              icon={<FileClock />}
              title={t('notReady.title')}
              body={t('notReady.body')}
              action={
                <ButtonLink to={`/app/orders/${orderId}`} replace variant="secondary" size="sm">
                  {t('actions.order')}
                </ButtonLink>
              }
            />
          </Card>
        )}

        {missing && !order.isPending && !order.data && (
          <Card>
            <EmptyState
              icon={<FileX />}
              title={t('notFound.title')}
              body={t('notFound.body')}
              action={
                <ButtonLink to="/app/invoices" replace variant="secondary" size="sm">
                  {t('actions.all')}
                </ButtonLink>
              }
            />
          </Card>
        )}

        {invoice && (
          <motion.div {...enter(0)}>
            <InvoiceDocument invoice={invoice} />
          </motion.div>
        )}
      </div>

      {invoice && (
        <>
          <PrintCopy>
            <InvoiceDocument invoice={invoice} variant="print" />
          </PrintCopy>
          <BottomBar>
            <div className="flex gap-2.5">
              <ButtonLink to={`/app/orders/${invoice.orderId}`} variant="secondary" size="lg" className="flex-1 px-3">
                {t('actions.order')}
              </ButtonLink>
              <Button variant="brand" size="lg" className="flex-1 px-3" onClick={() => onPrint(invoice)} leading={<Printer className="size-[18px]" strokeWidth={2} />}>
                {t('actions.print')}
              </Button>
            </div>
          </BottomBar>
        </>
      )}
    </Page>
  )
}
