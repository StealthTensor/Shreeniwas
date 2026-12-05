import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { ColumnChart, type ColumnSeries } from '@/components/charts/column-chart'
import { Card } from '@/components/ui/card'
import { LoadError } from '@/components/ui/load-error'
import { Skeleton } from '@/components/ui/skeleton'
import { useDownline } from '@/services/queries'
import { memberCounts, niceTicks, type ConfirmCounts, type Period } from './lib/sections'
import { PeriodTabs, SectionEmpty, SectionTitle } from './section-parts'

const CHART_HEIGHT = 132
const LEGS = ['left', 'right', 'total'] as const
/** Confirmed = paid (brand green), UnConfirmed = not yet paid (amber, as everywhere else in the app). */
const FILL = { confirmed: 'bg-forest-700', unconfirmed: 'bg-amber-500' } as const
const KINDS = ['confirmed', 'unconfirmed'] as const satisfies readonly (keyof ConfirmCounts)[]

/** Portal › Dashboard › Member Section › My Downline: new joins by leg, Confirmed vs UnConfirmed. Counts only. */
export function MemberSection() {
  const { t } = useTranslation('home')
  const [period, setPeriod] = useState<Period>('month')
  const { data: downline, isPending, isError, refetch } = useDownline()

  if (isError) return <LoadError onRetry={() => refetch()} />
  const counts = downline ? memberCounts(downline, period) : null
  const series: ColumnSeries[] = KINDS.map((k) => ({ key: k, label: t(`sections.member.${k}`), fill: FILL[k] }))
  const joined = counts ? counts.total.confirmed + counts.total.unconfirmed : 0

  return (
    <Card pad="md" className="space-y-4" role="region" aria-labelledby="member-section-title">
      <SectionTitle
        id="member-section-title"
        title={t('sections.member.title')}
        period={period}
        trailing={
          <Link to="/app/team" className="-mr-1 inline-flex shrink-0 items-center gap-0.5 rounded-lg px-1 py-0.5 text-sm text-zinc-500 hover:text-zinc-900">
            {t('sections.member.link')}
            <ChevronRight className="size-4" strokeWidth={1.75} />
          </Link>
        }
      />
      <PeriodTabs value={period} onChange={setPeriod} label={t('sections.periodLabel')} />

      {isPending || !counts ? (
        <Skeleton className="h-[220px] rounded-2xl" />
      ) : joined === 0 ? (
        <SectionEmpty height={CHART_HEIGHT + 22}>{t('sections.member.empty')}</SectionEmpty>
      ) : (
        <ColumnChart
          label={t('sections.member.chart')}
          series={series}
          ticks={niceTicks(Math.max(...LEGS.flatMap((l) => KINDS.map((k) => counts[l][k]))))}
          groups={LEGS.map((l) => ({ key: l, label: t(`sections.member.${l}`), values: KINDS.map((k) => counts[l][k]) }))}
          strongGroup="total"
          height={CHART_HEIGHT}
        />
      )}
    </Card>
  )
}
