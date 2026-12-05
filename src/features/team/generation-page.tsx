import { Users } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { ListGroup } from '@/components/ui/list-row'
import { Eyebrow } from '@/components/ui/section'
import { RowsSkeleton, Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/format'
import { enter } from '@/lib/motion'
import { useDownline } from '@/services/queries'
import { useSession } from '@/state/session'
import { DownlineRow } from './components/downline-row'
import { generationRows, type GenerationRow } from './lib/purchase'

function Totals({ rows }: { rows: readonly GenerationRow[] }) {
  const { t } = useTranslation('team')
  const total = rows.reduce((s, r) => s + r.total, 0)
  const confirmed = rows.reduce((s, r) => s + r.confirmed, 0)
  const stats = [
    { key: 'downline', value: total, cls: 'text-zinc-900 dark:text-zinc-50' },
    { key: 'confirmDownline', value: confirmed, cls: 'text-emerald-700 dark:text-emerald-400' },
    { key: 'unpaid', value: total - confirmed, cls: 'text-amber-700 dark:text-amber-400' },
  ] as const
  return (
    <Card pad="none">
      <dl className="grid grid-cols-3 divide-x divide-forest-100 dark:divide-zinc-900">
        {stats.map((s) => (
          <div key={s.key} className="flex min-w-0 flex-col justify-between px-2.5 py-4 text-center">
            <dt className="indic-relax text-xs leading-tight text-zinc-500 dark:text-zinc-400">{t(`generation.${s.key}`)}</dt>
            <dd className={`mt-1.5 text-[22px] leading-none font-semibold tracking-tight tabular-nums ${s.cls}`}>{formatNumber(s.value)}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

/** Portal › Generation Level-wise Count: Level, Total Count, Confirmed Count and a Total row. */
function LevelTable({ rows }: { rows: readonly GenerationRow[] }) {
  const { t } = useTranslation('team')
  const total = rows.reduce((s, r) => s + r.total, 0)
  const confirmed = rows.reduce((s, r) => s + r.confirmed, 0)
  const num = 'px-4 py-2.5 text-right tabular-nums'
  return (
    <section aria-labelledby="levels-title" className="space-y-2">
      <h2 id="levels-title" className="px-1 text-[15px] font-semibold tracking-tight">
        {t('generation.levelWise')}
      </h2>
      <Card pad="none" className="overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-forest-50/60 text-xs text-zinc-500 dark:bg-zinc-900/40 dark:text-zinc-400">
            <tr>
              <th scope="col" className="px-4 py-2.5 text-left font-medium">
                {t('generation.level')}
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">
                {t('generation.totalCount')}
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">
                {t('generation.confirmedCount')}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
            {rows.map((r) => (
              <tr key={r.level}>
                <th scope="row" className="px-4 py-2.5 text-left font-normal text-zinc-700 dark:text-zinc-300">
                  <button
                    type="button"
                    onClick={() => document.getElementById(`gen-${r.level}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="-mx-1 rounded-md px-1 underline-offset-4 hover:underline"
                  >
                    {t('list.level', { level: r.level })}
                  </button>
                </th>
                <td className={`${num} font-medium text-zinc-900 dark:text-zinc-100`}>{formatNumber(r.total)}</td>
                <td className={`${num} font-medium text-emerald-700 dark:text-emerald-400`}>{formatNumber(r.confirmed)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t border-forest-100 bg-forest-50/40 dark:border-zinc-900 dark:bg-zinc-900/30">
            <tr>
              <th scope="row" className="px-4 py-2.5 text-left font-semibold">
                {t('generation.total')}
              </th>
              <td className={`${num} font-semibold`}>{formatNumber(total)}</td>
              <td className={`${num} font-semibold text-emerald-700 dark:text-emerald-400`}>{formatNumber(confirmed)}</td>
            </tr>
          </tfoot>
        </table>
      </Card>
    </section>
  )
}

/** Portal › My Network › Generation Downline: the sponsor line, grouped by generation level. */
export function GenerationPage() {
  const { t } = useTranslation('team')
  const selfId = useSession((s) => s.memberId) ?? ''
  const { data, isPending, isError, refetch } = useDownline({})
  const rows = useMemo(() => generationRows(data ?? [], selfId), [data, selfId])

  return (
    <Page>
      <PageHeader title={t('generation.title')} backTo="/app/team" large subtitle={t('generation.subtitle')} />
      <div className="space-y-6 px-4 pt-2">
        {isPending && (
          <>
            <Skeleton className="h-[84px] rounded-3xl" />
            <Skeleton className="h-[280px] rounded-3xl" />
            <RowsSkeleton rows={4} />
          </>
        )}

        {isError && !data && (
          <Card>
            <EmptyState
              icon={<Users />}
              title={t('common:errors.loadFailed')}
              action={
                <Button variant="secondary" size="sm" onClick={() => refetch()}>
                  {t('common:actions.retry')}
                </Button>
              }
            />
          </Card>
        )}

        {data && rows.length === 0 && (
          <Card>
            <EmptyState icon={<Users />} title={t('list.noTeamTitle')} body={t('list.noTeamBody')} />
          </Card>
        )}

        {rows.length > 0 && (
          <>
            <motion.div {...enter(0)}>
              <Totals rows={rows} />
            </motion.div>
            <motion.div {...enter(1)}>
              <LevelTable rows={rows} />
            </motion.div>
            <motion.section {...enter(2)} aria-label={t('generation.listLabel')} className="space-y-5">
              {rows.map((r) => (
                <div key={r.level} id={`gen-${r.level}`} className="scroll-mt-20 space-y-2">
                  <Eyebrow className="flex items-center justify-between">
                    <span>{t('list.level', { level: r.level })}</span>
                    <span className="font-normal tracking-normal normal-case tabular-nums">
                      {t('generation.groupCount', { total: formatNumber(r.total), confirmed: formatNumber(r.confirmed) })}
                    </span>
                  </Eyebrow>
                  <ListGroup>
                    {r.members.map((m) => (
                      <DownlineRow key={m.id} m={m} showSponsor />
                    ))}
                  </ListGroup>
                </div>
              ))}
            </motion.section>
          </>
        )}
      </div>
    </Page>
  )
}
