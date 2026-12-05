import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { LogoMark } from '@/components/brand/logo'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { dayKey } from '@/lib/format'
import { springSoft } from '@/lib/motion'
import type { TicketMessage } from '@/types/domain'

export interface ThreadMessage extends TicketMessage {
  pending?: boolean
}

const DAY_MS = 86_400_000

function startOfDay(iso: string): number {
  const d = new Date(iso)
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

function DayLabel({ iso }: { iso: string }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const diff = Math.round((startOfDay(new Date().toISOString()) - startOfDay(iso)) / DAY_MS)
  const label = diff === 0 ? t('ticket.today') : diff === 1 ? t('ticket.yesterday') : f.date(iso, { weekday: 'short', day: 'numeric', month: 'short' })
  return (
    <div className="flex items-center gap-3 py-1 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
      <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
      <span className="tabular-nums">{label}</span>
      <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
    </div>
  )
}

function Bubble({ m, showAgent }: { m: ThreadMessage; showAgent: boolean }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const mine = m.from === 'me'
  return (
    <motion.div
      initial={m.pending ? { opacity: 0, y: 10, scale: 0.98 } : false}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={springSoft}
      className={cn('flex items-end gap-2', mine ? 'justify-end pl-12' : 'pr-10')}
    >
      {!mine && (
        <span className="mb-5 w-7 shrink-0">{showAgent && <LogoMark className="size-7" />}</span>
      )}
      <div className={cn('flex min-w-0 flex-col', mine ? 'items-end' : 'items-start')}>
        {!mine && showAgent && <span className="mb-1 px-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('ticket.agent')}</span>}
        <p
          className={cn(
            'indic-relax rounded-[20px] px-3.5 py-2.5 text-[15px] leading-snug [overflow-wrap:anywhere] whitespace-pre-wrap',
            mine
              ? 'rounded-br-md bg-forest-700 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'rounded-bl-md border border-zinc-200/80 bg-white text-zinc-900 dark:border-zinc-800/80 dark:bg-zinc-950 dark:text-zinc-100',
            m.pending && 'opacity-70',
          )}
        >
          {m.body}
        </p>
        <span className="mt-1 px-1 text-[11px] text-zinc-400 tabular-nums dark:text-zinc-500">{m.pending ? t('ticket.sending') : f.time(m.at)}</span>
      </div>
    </motion.div>
  )
}

/** Chat-style thread with day separators; consecutive support replies share one avatar. */
export function Thread({ messages }: { messages: readonly ThreadMessage[] }) {
  const { t } = useTranslation('account')
  return (
    <ol aria-label={t('ticket.thread')} className="space-y-3">
      {messages.map((m, i) => {
        const prev = messages[i - 1]
        const newDay = !prev || dayKey(prev.at) !== dayKey(m.at)
        const showAgent = m.from === 'support' && (newDay || prev?.from !== 'support')
        return (
          <li key={`${m.at}-${i}`} className="list-none space-y-3">
            {newDay && <DayLabel iso={m.at} />}
            <Bubble m={m} showAgent={showAgent} />
          </li>
        )
      })}
    </ol>
  )
}
