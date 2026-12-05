import { MapPin, Megaphone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import type { FeedItem } from '@/types/domain'

const TONE: Record<FeedItem['tone'], string> = {
  sprout: 'bg-forest-50 text-forest-800 dark:bg-sprout/10 dark:text-sprout',
  amber: 'bg-amber-50 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300',
  sky: 'bg-sky-50 text-sky-800 dark:bg-sky-400/10 dark:text-sky-300',
  rose: 'bg-rose-50 text-rose-800 dark:bg-rose-400/10 dark:text-rose-300',
  violet: 'bg-violet-50 text-violet-800 dark:bg-violet-400/10 dark:text-violet-300',
}

function DateTile({ item }: { item: FeedItem }) {
  const f = useLocaleFormat()
  if (item.kind !== 'event') {
    return (
      <span className={cn('inline-flex size-12 items-center justify-center rounded-2xl', TONE[item.tone])}>
        <Megaphone className="size-5" strokeWidth={1.75} />
      </span>
    )
  }
  return (
    <span className={cn('inline-flex size-12 flex-col items-center justify-center rounded-2xl leading-none', TONE[item.tone])}>
      <span className="text-[10px] font-semibold uppercase">{f.date(item.date, { month: 'short' })}</span>
      <span className="mt-0.5 text-lg font-semibold tabular-nums">{f.date(item.date, { day: 'numeric' })}</span>
    </span>
  )
}

/** Horizontally scrolling announcements — events first, snap-aligned. */
export function FeedStrip({ items }: { items: readonly FeedItem[] }) {
  const { t } = useTranslation('home')
  const ordered = [...items].sort((a, b) => Number(b.kind === 'event') - Number(a.kind === 'event'))
  return (
    <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2.5 overflow-x-auto px-4 pb-1">
      {ordered.map((item) => (
        <Link
          key={item.id}
          to="/app/account/news"
          onClick={() => tick()}
          className="flex w-[264px] shrink-0 snap-start flex-col rounded-3xl border border-zinc-200/80 bg-white p-4 transition-[background-color,transform] duration-150 ease-out-quint hover:bg-zinc-50 active:scale-[0.98] active:duration-0 dark:border-zinc-800/80 dark:bg-zinc-950 dark:hover:bg-zinc-900/60"
        >
          <div className="flex items-start justify-between gap-3">
            <DateTile item={item} />
            {item.kind === 'event' && (
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
                {t('feed.upcoming')}
              </span>
            )}
          </div>
          <p className="indic-relax mt-3 line-clamp-1 text-[15px] font-semibold tracking-tight">{t(`common:feed.${item.key}.title`)}</p>
          <p className="indic-relax mt-1 line-clamp-2 text-[13px] leading-snug text-zinc-500 dark:text-zinc-400">{t(`common:feed.${item.key}.body`)}</p>
          {item.city && (
            <p className="mt-auto inline-flex items-center gap-1 pt-3 text-xs text-zinc-500 dark:text-zinc-400">
              <MapPin className="size-3.5" strokeWidth={1.75} />
              {item.city}
            </p>
          )}
        </Link>
      ))}
    </div>
  )
}
