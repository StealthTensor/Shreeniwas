import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { LogoMark } from '@/components/brand/logo'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'
import type { Invoice } from '@/types/domain'
import { HALF_RATE_PCT, SELLER, splitInclusive } from '../lib/gst'
import { amountInWords } from '../lib/words'

function Meta({ label, children, mono }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">{label}</dt>
      <dd className={cn('mt-0.5 text-[13px] font-medium text-zinc-900 tabular-nums', mono && 'font-mono text-[12.5px]')}>{children}</dd>
    </div>
  )
}

function TotalRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', strong ? 'pt-2 text-[15px] font-semibold text-zinc-900' : 'text-[13px] text-zinc-600')}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}

interface InvoiceDocumentProps {
  invoice: Invoice
  /** `print` drops the card chrome so the sheet prints edge to edge on A4. */
  variant?: 'screen' | 'print'
}

/**
 * Printable GST tax invoice. Prices are GST-inclusive, so the tax is split out of the total:
 * taxable value + CGST 9% + SGST 9% (intra-state, Maharashtra).
 */
export function InvoiceDocument({ invoice, variant = 'screen' }: InvoiceDocumentProps) {
  const { t } = useTranslation('invoice')
  const f = useLocaleFormat()
  const tax = splitInclusive(invoice.total)
  const long = { day: 'numeric', month: 'short', year: 'numeric' } as const
  const money = (n: number) => formatINR(n, { decimals: true })
  const a = invoice.billTo.address

  return (
    <article
      aria-label={t('doc.label', { number: invoice.number })}
      className={cn(
        'bg-white text-zinc-900',
        variant === 'screen' ? 'rounded-3xl border border-forest-100 p-5' : 'mx-auto max-w-[180mm] p-0 text-[12px]',
      )}
    >
      <header className="border-b border-zinc-200 pb-4">
        <div className="flex items-center justify-between gap-4">
          <LogoMark className="size-10 shrink-0" />
          <p className="rounded-md border border-zinc-900 px-2 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase">{t('doc.title')}</p>
        </div>
        <p className="mt-3 text-[15px] leading-tight font-semibold tracking-tight">{SELLER.name}</p>
        <p className="mt-0.5 text-[12px] text-zinc-500">
          {SELLER.city} · {t('doc.state', { code: SELLER.stateCode })}
        </p>
      </header>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-b border-zinc-200 py-4">
        <Meta label={t('fields.invoiceNo')} mono>
          {invoice.number}
        </Meta>
        <Meta label={t('fields.invoiceDate')}>{f.date(invoice.date, long)}</Meta>
        <Meta label={t('fields.orderNo')} mono>
          {invoice.orderId}
        </Meta>
        <Meta label={t('fields.orderDate')}>{f.date(invoice.orderDate, long)}</Meta>
        <Meta label={t('fields.payment')}>{t(`payment.${invoice.paymentMethod}`)}</Meta>
        <Meta label={t('fields.placeOfSupply')}>{t('doc.supply', { code: SELLER.stateCode })}</Meta>
      </dl>

      <section className="border-b border-zinc-200 py-4">
        <h3 className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">{t('fields.billTo')}</h3>
        <p className="mt-1 text-[15px] font-semibold tracking-tight">{invoice.billTo.name}</p>
        <p className="text-[12.5px] text-zinc-600">
          {t('doc.memberId')} <span className="font-mono">{invoice.billTo.memberId}</span>
        </p>
        <p className="mt-1 text-[13px] leading-snug text-zinc-700">
          {a.line1}, {a.landmark}
          <br />
          {a.city}, {a.state} <span className="tabular-nums">{a.pincode}</span>
        </p>
        <p className="mt-0.5 text-[12.5px] text-zinc-600 tabular-nums">
          {t('doc.mobile')} {invoice.billTo.phone}
        </p>
      </section>

      <table className="mt-3 w-full table-fixed text-[13px]">
        <caption className="sr-only">{t('items.caption')}</caption>
        <thead>
          <tr className="border-b border-zinc-200 text-[11px] tracking-wide text-zinc-500 uppercase">
            <th scope="col" className="py-2 pr-2 text-left font-medium">
              {t('items.item')}
            </th>
            <th scope="col" className="w-11 px-1 py-2 text-right font-medium whitespace-nowrap">
              {t('items.qty')}
            </th>
            <th scope="col" className="w-[72px] px-1 py-2 text-right font-medium whitespace-nowrap">
              {t('items.rate')}
            </th>
            <th scope="col" className="w-[80px] py-2 pl-1 text-right font-medium whitespace-nowrap">
              {t('items.amount')}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {invoice.lines.map((l) => (
            <tr key={l.productId} className="align-top">
              <td className="py-2.5 pr-2">
                <p className="leading-snug font-medium">{l.name}</p>
                <p className="mt-0.5 text-[11.5px] text-zinc-500 tabular-nums">
                  {t('items.hsn', { code: l.hsn })} · {t('items.bv', { value: formatNumber(l.bv) })}
                </p>
              </td>
              <td className="px-1 py-2.5 text-right tabular-nums">{formatNumber(l.qty)}</td>
              <td className="px-1 py-2.5 text-right tabular-nums">{formatINR(l.rate)}</td>
              <td className="py-2.5 pl-1 text-right font-medium tabular-nums">{formatINR(l.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="mt-1 space-y-1.5 border-t border-zinc-200 pt-3">
        <TotalRow label={t('totals.taxable')} value={money(tax.taxable)} />
        <TotalRow label={t('totals.cgst', { pct: HALF_RATE_PCT })} value={money(tax.cgst)} />
        <TotalRow label={t('totals.sgst', { pct: HALF_RATE_PCT })} value={money(tax.sgst)} />
        <div className="border-t border-dashed border-zinc-300">
          <TotalRow label={t('totals.total')} value={money(tax.total)} strong />
        </div>
      </dl>

      <div className="mt-3 rounded-xl bg-zinc-50 px-3 py-2.5 print:border print:border-zinc-200 print:bg-white">
        <p className="text-[11px] font-medium tracking-wide text-zinc-500 uppercase">{t('totals.inWords')}</p>
        <p lang="en" className="mt-0.5 text-[13px] font-medium">
          {amountInWords(invoice.total)}
        </p>
      </div>

      <footer className="mt-4 space-y-1 border-t border-zinc-200 pt-3 text-[11.5px] leading-snug text-zinc-500">
        <p className="flex justify-between gap-3">
          <span>{t('doc.inclusive')}</span>
          <span className="shrink-0 font-medium text-zinc-700 tabular-nums">{t('items.totalBv', { value: formatNumber(invoice.bv) })}</span>
        </p>
        <p>{t('doc.computer')}</p>
      </footer>
    </article>
  )
}
