import { Search, SearchX, Users, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { TextInput } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { ListGroup } from '@/components/ui/list-row'
import { Eyebrow } from '@/components/ui/section'
import { Segmented } from '@/components/ui/segmented'
import { RowsSkeleton } from '@/components/ui/skeleton'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { DownlineFilter } from '@/services/api'
import { useDownline } from '@/services/queries'
import type { DownlineMember, Side } from '@/types/domain'
import { PAYMENT_DOT, PAYMENTS, isPayment } from '../lib/purchase'
import { useDebounced } from '../lib/use-debounced'
import { DownlineRow } from './downline-row'
import { FilterChip } from './filter-chip'

type SideFilter = 'all' | Side
const SIDES: readonly SideFilter[] = ['all', 'left', 'right']

/** Filters live in the URL so they survive opening a member and coming back. */
function useDownlineFilters() {
  const [params, setParams] = useSearchParams()
  const sideParam = params.get('side')
  const payParam = params.get('pay')
  const state = {
    side: (sideParam === 'left' || sideParam === 'right' ? sideParam : 'all') as SideFilter,
    payment: isPayment(payParam) ? payParam : null,
    directOnly: params.get('direct') === '1',
    query: params.get('q') ?? '',
  }
  const set = (key: 'side' | 'pay' | 'direct' | 'q', value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  const clear = () => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })
  return { ...state, set, clear }
}

function groupByLevel(list: readonly DownlineMember[]): [number, DownlineMember[]][] {
  const groups = list.reduce<Record<number, DownlineMember[]>>((acc, m) => ({ ...acc, [m.level]: [...(acc[m.level] ?? []), m] }), {})
  return Object.entries(groups)
    .map(([level, members]) => [Number(level), members] as [number, DownlineMember[]])
    .sort((a, b) => a[0] - b[0])
}

export function DownlineSection() {
  const { t } = useTranslation('team')
  const f = useDownlineFilters()
  const query = useDebounced(f.query.trim())

  const filter: DownlineFilter = useMemo(
    () => ({
      ...(f.side !== 'all' ? { side: f.side } : {}),
      ...(f.payment ? { payment: f.payment } : {}),
      ...(f.directOnly ? { directOnly: true } : {}),
      ...(query ? { query } : {}),
    }),
    [f.side, f.payment, f.directOnly, query],
  )
  const { data, isPending, isError, isFetching, isPlaceholderData, refetch } = useDownline(filter)
  const groups = useMemo(() => groupByLevel(data ?? []), [data])
  const filtered = f.side !== 'all' || f.payment !== null || f.directOnly || f.query.trim() !== ''

  return (
    <section aria-labelledby="downline-title" className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-1">
        <h2 id="downline-title" className="text-[15px] font-semibold tracking-tight">
          {t('list.title')}
        </h2>
        <span className="inline-flex items-center gap-2 text-sm text-zinc-500 tabular-nums dark:text-zinc-400" aria-live="polite">
          {isFetching && isPlaceholderData && <Spinner className="size-3.5" />}
          {data && t('list.results', { count: data.length, value: formatNumber(data.length) })}
        </span>
      </div>

      <TextInput
        aria-label={t('list.searchLabel')}
        placeholder={t('list.searchPlaceholder')}
        value={f.query}
        onChange={(e) => f.set('q', e.target.value)}
        leading={<Search />}
        trailing={
          f.query ? <IconButton size="sm" label={t('common:actions.clear')} icon={<X className="size-4" strokeWidth={2} />} onClick={() => f.set('q', null)} /> : undefined
        }
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        spellCheck={false}
      />

      <Segmented
        label={t('list.sideLabel')}
        size="md"
        block
        options={SIDES.map((s) => ({ value: s, label: s === 'all' ? t('list.all') : t(`common:side.${s}`) }))}
        value={f.side}
        onChange={(s) => f.set('side', s === 'all' ? null : s)}
      />

      <div role="group" aria-label={t('list.filtersLabel')} className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1">
        {PAYMENTS.map((p) => (
          <FilterChip key={p} selected={f.payment === p} dot={PAYMENT_DOT[p]} onToggle={() => f.set('pay', f.payment === p ? null : p)}>
            {t(`payment.${p}`)}
          </FilterChip>
        ))}
        <span aria-hidden className="mx-0.5 my-1.5 w-px shrink-0 bg-zinc-200 dark:bg-zinc-800" />
        <FilterChip selected={f.directOnly} onToggle={() => f.set('direct', f.directOnly ? null : '1')}>
          {t('list.directs')}
        </FilterChip>
      </div>

      {isPending && <RowsSkeleton rows={6} />}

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

      {data && data.length === 0 && (
        <Card>
          {filtered ? (
            <EmptyState
              icon={<SearchX />}
              title={t('list.emptyTitle')}
              body={t('list.emptyBody')}
              action={
                <Button variant="secondary" size="sm" onClick={f.clear}>
                  {t('list.clearFilters')}
                </Button>
              }
            />
          ) : (
            <EmptyState icon={<Users />} title={t('list.noTeamTitle')} body={t('list.noTeamBody')} />
          )}
        </Card>
      )}

      <div className={cn('space-y-5 transition-opacity duration-200', isFetching && isPlaceholderData && 'opacity-60')}>
        {groups.map(([level, members], i) => (
          <motion.div key={level} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 6) * 0.03 }} className="space-y-2">
            <Eyebrow className="flex items-center justify-between">
              <span>{t('list.level', { level })}</span>
              <span className="font-normal tracking-normal normal-case tabular-nums">{formatNumber(members.length)}</span>
            </Eyebrow>
            <ListGroup>
              {members.map((m) => (
                <DownlineRow key={m.id} m={m} />
              ))}
            </ListGroup>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
