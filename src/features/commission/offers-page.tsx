import { CalendarDays, Palmtree, Plane } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge, type Tone } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import type { SchemeReport, SchemeTier } from '@/data/commission'
import { DetailList, DetailRow } from '@/components/ui/detail-list'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useSchemes } from '@/services/queries'
import { BandHeader, ReportCard } from './components/cells'
import { LegTable } from './components/leg-table'
import { usePayoutDate } from './components/payout-card'
import { QueryBlock, ReportPage } from './components/report-page'

/** The company's own poster; the drawn header stands in if it fails to load. */
const POSTER = '/offers/goa-tour.jpg'

const STATUS_TONE: Record<SchemeReport['status'], Tone> = { active: 'positive', upcoming: 'info', closed: 'neutral' }
const TIER_RING: Record<SchemeTier['key'], string> = {
  fresher: 'bg-[#c98a4b]',
  silver: 'bg-zinc-400',
  gold: 'bg-amber-400',
}

function DrawnHeader() {
  const { t } = useTranslation('commission')
  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-[#0b5f7a] px-5 pt-5 pb-6 text-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_85%_10%,rgb(255_214_120/0.55),transparent_60%),linear-gradient(180deg,#0e7fa0_0%,#0b6585_55%,#0a4f68_100%)]"
      />
      <div aria-hidden className="absolute top-5 right-7 -z-10 size-14 rounded-full bg-amber-200/80 shadow-[0_0_40px_10px_rgb(253_230_138/0.45)]" />
      <svg aria-hidden viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-12 w-full text-white/15">
        <path d="M0 30 Q50 10 100 30 T200 30 T300 30 T400 30 V60 H0Z" fill="currentColor" />
        <path d="M0 42 Q50 24 100 42 T200 42 T300 42 T400 42 V60 H0Z" fill="currentColor" />
      </svg>
      <Palmtree aria-hidden className="absolute -bottom-1 -left-2 -z-10 size-24 text-[#07384a]/70" strokeWidth={1.25} />
      <p className="text-[11px] font-semibold tracking-[0.14em] text-amber-100 uppercase">{t('offers.eyebrow')}</p>
      <p className="mt-2 text-[34px] leading-none font-bold tracking-tight">{t('offers.name')}</p>
      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-white/85">
        <Plane className="size-4" strokeWidth={1.75} />
        {t('offers.duration')}
      </p>
    </div>
  )
}

function Poster() {
  const { t } = useTranslation('commission')
  const [ok, setOk] = useState(true)
  if (!ok) return <DrawnHeader />
  return (
    <img
      src={POSTER}
      alt={t('offers.posterAlt')}
      width={900}
      height={1125}
      onError={() => setOk(false)}
      className="aspect-[4/5] w-full rounded-3xl border border-forest-100 bg-forest-50 object-cover"
    />
  )
}

function SchemeDetails({ scheme }: { scheme: SchemeReport }) {
  const { t } = useTranslation('commission')
  const date = usePayoutDate()
  return (
    <ReportCard>
      <BandHeader title={t('offers.name')} trailing={<Badge tone={STATUS_TONE[scheme.status]} size="sm">{t(`offers.status.${scheme.status}`)}</Badge>} />
      <DetailList>
        <DetailRow label={t('offers.schemeName')}>{t('offers.name')}</DetailRow>
        <DetailRow label={t('offers.offerName')}>
          <span className="indic-relax">{t('offers.offer')}</span>
        </DetailRow>
        <DetailRow label={t('offers.basedOn')}>{t('offers.basedOnValue')}</DetailRow>
        <DetailRow label={t('offers.subType')}>{t('offers.subTypeValue')}</DetailRow>
        <DetailRow label={t('offers.period')}>
          <span className="block">{t('offers.periodValue', { from: date(scheme.from), to: date(scheme.to) })}</span>
          {scheme.status === 'active' && (
            <span className="mt-0.5 inline-flex items-center gap-1 text-xs font-normal text-forest-700">
              <CalendarDays className="size-3.5" strokeWidth={1.75} />
              {t('offers.daysLeft', { count: scheme.daysLeft })}
            </span>
          )}
        </DetailRow>
      </DetailList>
    </ReportCard>
  )
}

function YourPv({ scheme }: { scheme: SchemeReport }) {
  const { t } = useTranslation('commission')
  return (
    <section className="rounded-3xl border border-forest-200 bg-forest-50 px-4 py-3.5">
      <h2 className="text-[14px] font-semibold text-forest-900">{t('offers.yourPv')}</h2>
      <dl className="mt-2.5 grid grid-cols-2 gap-2">
        {(['left', 'right'] as const).map((leg) => (
          <div key={leg} className="rounded-2xl border border-forest-100 bg-white px-3 py-2.5">
            <dt className="text-xs text-zinc-500">{t(`legs.${leg}`)}</dt>
            <dd className="mt-0.5 text-[20px] leading-tight font-semibold text-zinc-900 tabular-nums">{t('pv', { pv: formatNumber(scheme.actual[leg]) })}</dd>
          </div>
        ))}
      </dl>
      <p className="indic-relax mt-2.5 text-xs leading-relaxed text-forest-900/75">{t('offers.rule')}</p>
    </section>
  )
}

function TierCard({ tier }: { tier: SchemeTier }) {
  const { t } = useTranslation('commission')
  const { left, right } = tier.short
  const need =
    left > 0 && right > 0
      ? t('offers.needBoth', { left: formatNumber(left), right: formatNumber(right) })
      : left > 0
        ? t('offers.needLeft', { left: formatNumber(left) })
        : right > 0
          ? t('offers.needRight', { right: formatNumber(right) })
          : t('offers.done')
  return (
    <ReportCard>
      <div className="flex items-center justify-between gap-3 px-4 pt-3.5">
        <p className="flex items-center gap-2 text-[16px] font-semibold tracking-tight text-zinc-900">
          <span aria-hidden className={cn('size-2.5 rounded-full', TIER_RING[tier.key])} />
          {t(`offers.tier.${tier.key}`)}
        </p>
        <Badge tone={tier.achieved ? 'positive' : 'warning'} dot>
          {t(`offers.tierStatus.${tier.achieved ? 'achieved' : 'pending'}`)}
        </Badge>
      </div>
      <div className="px-4 pt-2 pb-3">
        <LegTable
          rows={[
            { key: 'required', label: t('offers.required'), left: tier.required.left, right: tier.required.right },
            { key: 'actual', label: t('offers.actual'), left: tier.actual.left, right: tier.actual.right, strong: true },
          ]}
        />
      </div>
      <div className="border-t border-forest-100 px-4 py-3">
        <div className="flex items-baseline justify-between gap-3 text-[13px]">
          <span className="text-zinc-600">{t('offers.achievement')}</span>
          <span className="text-[15px] font-semibold text-forest-800 tabular-nums">{t('offers.achievementValue', { value: tier.achievement })}</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-forest-100" aria-hidden>
          <div className="h-full rounded-full bg-forest-600" style={{ width: `${tier.achievement}%` }} />
        </div>
        <p className="indic-relax mt-2 text-xs text-zinc-600 tabular-nums">{need}</p>
      </div>
    </ReportCard>
  )
}

function Scheme({ scheme }: { scheme: SchemeReport }) {
  const { t } = useTranslation('commission')
  return (
    <div className="space-y-4">
      <motion.div {...enter(1)}>
        <SchemeDetails scheme={scheme} />
      </motion.div>
      <motion.div {...enter(2)}>
        <YourPv scheme={scheme} />
      </motion.div>
      {scheme.tiers.map((tier, i) => (
        <motion.div key={tier.key} {...enter(3 + i)}>
          <TierCard tier={tier} />
        </motion.div>
      ))}
      <p className="indic-relax px-2 text-center text-[13px] font-medium text-zinc-600">{t('offers.travel')}</p>
    </div>
  )
}

export function SchemesOffersPage() {
  const { t } = useTranslation('commission')
  const query = useSchemes()
  return (
    <ReportPage title={t('offers.title')} subtitle={t('offers.subtitle')}>
      <motion.div {...enter(0)}>
        <Poster />
      </motion.div>
      <QueryBlock query={query} skeleton={<Skeleton className="h-[300px] rounded-3xl" />}>
        {(scheme) => <Scheme scheme={scheme} />}
      </QueryBlock>
    </ReportPage>
  )
}
