import { FileQuestion, Info, Redo2 } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { PAYOUT } from '@/data/catalog'
import type { IncomeLine, Payout, PvFlow } from '@/data/commission'
import { DetailList, DetailRow } from '@/components/ui/detail-list'
import { ratePercent } from '@/lib/format'
import { cn } from '@/lib/cn'
import { formatINR, formatNumber } from '@/lib/format'
import { enter } from '@/lib/motion'
import { usePayout } from '@/services/queries'
import { BandHeader, ReportCard } from './components/cells'
import { LegTable } from './components/leg-table'
import { usePayoutDate } from './components/payout-card'
import { QueryBlock, ReportPage } from './components/report-page'

const LEDGER = '/app/commission/ledger'
const PAIR_TYPES = new Set(['binary', 'matching'])

type Sign = '×' | '+' | '−' | '='

interface StepProps {
  sign?: Sign
  label: ReactNode
  hint?: ReactNode
  value: ReactNode
  strong?: boolean
  rule?: boolean
}

/** One line of the worked sum: operator, what it is, how much. */
function Step({ sign, label, hint, value, strong, rule }: StepProps) {
  return (
    <div className={cn('flex items-start gap-2.5 py-2', rule && 'mt-1 border-t border-dashed border-forest-200 pt-3')}>
      <span aria-hidden className="w-4 shrink-0 text-center text-[15px] leading-6 font-semibold text-forest-700">
        {sign}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('indic-relax text-[14px] leading-6', strong ? 'font-semibold text-zinc-900' : 'text-zinc-700')}>{label}</p>
        {hint && <p className="indic-relax text-xs leading-relaxed text-zinc-500">{hint}</p>}
      </div>
      <p className={cn('shrink-0 text-right leading-6 tabular-nums', strong ? 'text-[16px] font-semibold text-forest-800' : 'text-[14px] font-medium text-zinc-900')}>
        {value}
      </p>
    </div>
  )
}

function Hero({ payout }: { payout: Payout }) {
  const { t } = useTranslation('commission')
  return (
    <div className="surface-brand relative overflow-hidden rounded-3xl px-5 py-5 text-white">
      <p className="indic-relax text-[13px] font-medium text-white/80">{t('statement.netCredited')}</p>
      <p className="mt-1.5 text-[38px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{formatINR(payout.netAmount)}</p>
      <p className="indic-relax mt-2.5 text-[13px] text-white/80 tabular-nums">
        {t('statement.incomeLessDeduction', { income: formatINR(payout.totalIncome), deduction: formatINR(payout.totalDeduction) })}
      </p>
    </div>
  )
}

function PvRule({ rate }: { rate: number }) {
  const { t } = useTranslation('commission')
  return (
    <div className="rounded-3xl border border-forest-200 bg-forest-50 px-4 py-3.5">
      <p className="text-[17px] font-semibold tracking-tight text-forest-900 tabular-nums">{t('statement.pvRule', { rate: formatINR(rate) })}</p>
      <p className="indic-relax mt-1 text-[13px] leading-relaxed text-forest-900/75">{t('statement.pvRuleBody', { rate: formatINR(rate) })}</p>
    </div>
  )
}

function Deductions({ payout }: { payout: Payout }) {
  const { t } = useTranslation('commission')
  return (
    <>
      <Step sign="=" label={t('statement.totalIncome')} value={formatINR(payout.totalIncome)} strong rule />
      <Step sign="−" label={t('statement.tds', { rate: ratePercent(PAYOUT.tdsRate) })} value={formatINR(payout.tds)} />
      <Step sign="−" label={t('statement.admin', { rate: ratePercent(PAYOUT.adminRate) })} value={formatINR(payout.admin)} />
      <Step sign="=" label={t('statement.net')} value={formatINR(payout.netAmount)} strong rule />
    </>
  )
}

function CarryForward({ flow }: { flow: PvFlow }) {
  const { t } = useTranslation('commission')
  const none = flow.cf.left + flow.cf.right === 0
  return (
    <div className="border-t border-forest-100 bg-forest-50/60 px-4 py-3.5">
      <p className="flex items-center gap-2 text-[14px] font-semibold text-zinc-900">
        <Redo2 className="size-4 text-forest-700" strokeWidth={2} />
        {t('statement.cfTitle')}
      </p>
      <dl className="mt-2.5 grid grid-cols-2 gap-2">
        {(['left', 'right'] as const).map((leg) => (
          <div key={leg} className="rounded-2xl border border-forest-100 bg-white px-3 py-2.5">
            <dt className="text-xs text-zinc-500">{t(`legs.${leg}`)}</dt>
            <dd className="mt-0.5 text-[17px] font-semibold text-zinc-900 tabular-nums">{t('pv', { pv: formatNumber(flow.cf[leg]) })}</dd>
          </div>
        ))}
      </dl>
      <p className="indic-relax mt-2.5 text-xs leading-relaxed text-zinc-600">{none ? t('statement.cfNone') : t('statement.cfBody')}</p>
    </div>
  )
}

function DailyCalculation({ payout, flow }: { payout: Payout; flow: PvFlow }) {
  const { t } = useTranslation('commission')
  const pairTypes = payout.lines.filter((l) => PAIR_TYPES.has(l.type)).map((l) => t(`common:income.${l.type}`))
  const others: IncomeLine[] = payout.lines.filter((l) => !PAIR_TYPES.has(l.type))
  return (
    <ReportCard>
      <BandHeader title={t('statement.howTitle')} />
      <div className="px-4 pt-3.5">
        <p className="text-[13px] font-semibold text-zinc-900">{t('statement.pvTitle')}</p>
        <LegTable
          className="mt-2"
          rows={[
            { key: 'bf', label: t('statement.rowBf'), left: flow.bf.left, right: flow.bf.right },
            { key: 'new', label: t('statement.rowNew'), left: flow.fresh.left, right: flow.fresh.right },
            { key: 'total', label: t('statement.rowTotal'), left: flow.total.left, right: flow.total.right, strong: true },
          ]}
        />
      </div>
      <div className="px-4 pt-2 pb-2">
        <Step
          label={t('statement.matched')}
          hint={t('statement.matchedHint', { left: formatNumber(flow.total.left), right: formatNumber(flow.total.right) })}
          value={t('pv', { pv: formatNumber(flow.matched) })}
          strong
          rule
        />
        <Step sign="×" label={t('statement.times')} value={formatINR(payout.rate)} />
        <Step
          sign="="
          label={t('statement.matchingIncome')}
          hint={pairTypes.length > 0 ? t('statement.creditedAs', { types: pairTypes.join(' + ') }) : t('statement.noMatch')}
          value={formatINR(payout.matchingIncome)}
        />
        {others.map((l) => (
          <Step key={l.type} sign="+" label={t(`common:income.${l.type}`)} value={formatINR(l.gross)} />
        ))}
        <Deductions payout={payout} />
      </div>
      <CarryForward flow={flow} />
    </ReportCard>
  )
}

function RewardCalculation({ payout }: { payout: Payout }) {
  const { t } = useTranslation('commission')
  return (
    <ReportCard>
      <BandHeader title={t('statement.rewardTitle')} />
      <div className="px-4 pt-2 pb-2">
        {payout.lines.map((l) => (
          <Step key={l.type} label={t(`common:income.${l.type}`)} value={formatINR(l.gross)} />
        ))}
        <Deductions payout={payout} />
      </div>
      <p className="indic-relax flex items-start gap-2 border-t border-forest-100 bg-forest-50/60 px-4 py-3 text-xs leading-relaxed text-zinc-600">
        <Info className="mt-px size-4 shrink-0 text-forest-700" strokeWidth={1.75} />
        {t('statement.rewardBody')}
      </p>
    </ReportCard>
  )
}

function Details({ payout }: { payout: Payout }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  return (
    <ReportCard>
      <BandHeader title={t('statement.details')} />
      <DetailList>
        <div className="px-4 py-3">
          <dt className="indic-relax text-[14px] text-zinc-500">{t('cols.payoutNo')}</dt>
          <dd className="indic-relax mt-0.5 text-[14px] font-medium text-zinc-900 tabular-nums">
            {t('payoutNo', { no: payout.no })} <span className="font-normal text-zinc-500">({t(`remark.${payout.kind}`)})</span>
          </dd>
        </div>
        <DetailRow label={t('cols.startDate')}>{date(payout.startDate)}</DetailRow>
        <DetailRow label={t('cols.endDate')}>{date(payout.endDate)}</DetailRow>
        <DetailRow label={t('cols.totalIncome')}>{formatINR(payout.totalIncome)}</DetailRow>
        <DetailRow label={t('cols.totalDeduction')}>{formatINR(payout.totalDeduction)}</DetailRow>
        <DetailRow label={t('cols.bf')}>{formatINR(payout.bfAmount)}</DetailRow>
        <DetailRow label={t('cols.cf')}>{formatINR(payout.cfAmount)}</DetailRow>
        <DetailRow label={t('cols.net')}>
          <span className="font-semibold text-forest-800">{formatINR(payout.netAmount)}</span>
        </DetailRow>
      </DetailList>
    </ReportCard>
  )
}

function Statement({ payout }: { payout: Payout }) {
  return (
    <div className="space-y-4">
      <motion.div {...enter(0)}>
        <Hero payout={payout} />
      </motion.div>
      {payout.pv ? (
        <>
          <motion.div {...enter(1)}>
            <PvRule rate={payout.rate} />
          </motion.div>
          <motion.div {...enter(2)}>
            <DailyCalculation payout={payout} flow={payout.pv} />
          </motion.div>
        </>
      ) : (
        <motion.div {...enter(1)}>
          <RewardCalculation payout={payout} />
        </motion.div>
      )}
      <motion.div {...enter(3)}>
        <Details payout={payout} />
      </motion.div>
    </div>
  )
}

function NotFound() {
  const { t } = useTranslation('commission')
  return (
    <Card className="border-forest-100">
      <EmptyState
        icon={<FileQuestion />}
        title={t('statement.notFound')}
        body={t('statement.notFoundBody')}
        action={
          <ButtonLink variant="secondary" size="sm" to={LEDGER}>
            {t('statement.backToLedger')}
          </ButtonLink>
        }
      />
    </Card>
  )
}

export function PayoutStatementPage() {
  const { t } = useTranslation('commission')
  const { payoutId = '' } = useParams()
  const query = usePayout(payoutId)
  const date = usePayoutDate()
  const payout = query.data
  const title = payout ? t('payoutNo', { no: payout.no }) : t('cols.viewStatement')
  const subtitle = payout ? `(${t(`remark.${payout.kind}`)}) · ${t('statement.business', { date: date(payout.startDate) })}` : undefined

  return (
    <ReportPage title={title} subtitle={subtitle} backTo={LEDGER}>
      <QueryBlock query={query} skeleton={<Skeleton className="h-[420px] rounded-3xl" />}>
        {(data) => (data ? <Statement payout={data} /> : <NotFound />)}
      </QueryBlock>
    </ReportPage>
  )
}
