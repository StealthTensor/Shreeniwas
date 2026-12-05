import { CalendarDays, MapPin, Megaphone, Newspaper } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { Eyebrow } from '@/components/ui/section'
import { Segmented } from '@/components/ui/segmented'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { enter } from '@/lib/motion'
import { useFeed } from '@/services/queries'
import type { FeedItem } from '@/types/domain'
import { LoadError } from '@/components/ui/load-error'

type Filter = 'all' | 'event' | 'news'

const EVENT_TILE = 'bg-forest-50 text-forest-800 dark:bg-sprout/10 dark:text-sprout'
const NEWS_TILE = 'bg-sky-50 text-sky-700 dark:bg-sky-400/10 dark:text-sky-300'

const DAY_MS = 86_400_000

function Tile({ item }: { item: FeedItem }) {
  const f = useLocaleFormat()
  if (item.kind !== 'event') {
    return (
      <span aria-hidden className={cn('inline-flex size-14 shrink-0 items-center justify-center rounded-2xl', NEWS_TILE)}>
        <Megaphone className="size-5" strokeWidth={1.75} />
      </span>
    )
  }
  return (
    <span aria-hidden className={cn('inline-flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl leading-none', EVENT_TILE)}>
      <span className="text-[10px] font-semibold uppercase">{f.date(item.date, { month: 'short' })}</span>
      <span className="mt-1 text-xl font-semibold tabular-nums">{f.date(item.date, { day: 'numeric' })}</span>
    </span>
  )
}

function FeedCard({ item }: { item: FeedItem }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const days = Math.ceil((new Date(item.date).getTime() - Date.now()) / DAY_MS)
  return (
    <Card pad="lg" className="flex gap-4">
      <Tile item={item} />
      <article className="min-w-0 flex-1">
        <h3 className="indic-relax text-[15px] leading-snug font-semibold tracking-tight">{t(`common:feed.${item.key}.title`)}</h3>
        <p className="indic-relax mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{t(`common:feed.${item.key}.body`)}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
          {item.kind === 'event' ? (
            <>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-3.5" strokeWidth={1.75} />
                {f.date(item.date, { weekday: 'short', day: 'numeric', month: 'short' })}
              </span>
              {item.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" strokeWidth={1.75} />
                  {item.city}
                </span>
              )}
              {days >= 0 && <span className="rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">{t('news.inDays', { count: days })}</span>}
            </>
          ) : (
            <span>{f.relative(item.date)}</span>
          )}
        </p>
      </article>
    </Card>
  )
}

function Group({ title, items, index }: { title: string; items: readonly FeedItem[]; index: number }) {
  if (items.length === 0) return null
  return (
    <motion.section {...enter(index)} className="space-y-2">
      <Eyebrow>{title}</Eyebrow>
      <div className="space-y-2.5">
        {items.map((item) => (
          <FeedCard key={item.id} item={item} />
        ))}
      </div>
    </motion.section>
  )
}

export function NewsPage() {
  const { t } = useTranslation('account')
  const { data, isPending, isError, refetch } = useFeed()
  const [filter, setFilter] = useState<Filter>('all')

  // Soonest event first; newest news first.
  const events = (data ?? []).filter((i) => i.kind === 'event').sort((a, b) => a.date.localeCompare(b.date))
  const news = (data ?? []).filter((i) => i.kind === 'news').sort((a, b) => b.date.localeCompare(a.date))
  const showEvents = filter !== 'news'
  const showNews = filter !== 'event'
  const empty = data !== undefined && (showEvents ? events.length : 0) + (showNews ? news.length : 0) === 0

  return (
    <Page>
      <PageHeader title={t('news.title')} backTo="/app/account" large />
      <div className="space-y-6 px-4 pt-2">
        <Segmented<Filter>
          block
          size="md"
          label={t('news.filter')}
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: t('news.all') },
            { value: 'event', label: t('news.events') },
            { value: 'news', label: t('news.news') },
          ]}
        />
        {isPending && (
          <div className="space-y-2.5">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-[128px] rounded-3xl" />
            ))}
          </div>
        )}
        {isError && <LoadError onRetry={() => refetch()} />}
        {empty && (
          <Card>
            <EmptyState icon={<Newspaper />} title={t('news.empty')} body={t('news.emptyBody')} />
          </Card>
        )}
        {showEvents && <Group key={`e-${filter}`} title={t('news.upcoming')} items={events} index={0} />}
        {showNews && <Group key={`n-${filter}`} title={t('news.latest')} items={news} index={showEvents ? 1 : 0} />}
      </div>
    </Page>
  )
}
