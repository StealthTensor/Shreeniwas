import { ArrowUp, SearchX } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from 'react-router'
import { toast } from 'sonner'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconTile } from '@/components/ui/icon-tile'
import { Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { buzz, tick } from '@/lib/haptics'
import { enter } from '@/lib/motion'
import { useReplyTicket, useTicket } from '@/services/queries'
import type { Ticket } from '@/types/domain'
import { LoadError } from '@/components/ui/load-error'
import { Thread, type ThreadMessage } from './components/thread'
import { CATEGORY_ICON, TICKET_STATUS_TONE } from './meta'

/** Mirrors the API rule: replies need at least two characters. */
const MIN_REPLY = 2
const MAX_REPLY = 1000

function Summary({ ticket }: { ticket: Ticket }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const Icon = CATEGORY_ICON[ticket.category]
  return (
    <Card className="flex items-start gap-3">
      <IconTile icon={<Icon />} />
      <div className="min-w-0 flex-1">
        <p className="indic-relax text-[17px] leading-snug font-semibold tracking-tight">{ticket.subject}</p>
        <p className="mt-1 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
          {t(`category.${ticket.category}.label`)} · {t('ticket.opened', { date: f.date(ticket.createdAt, { day: 'numeric', month: 'short', year: 'numeric' }) })}
        </p>
      </div>
    </Card>
  )
}

interface ComposerProps {
  sending: boolean
  onSend: (body: string, onFail: () => void) => void
}

function Composer({ sending, onSend }: ComposerProps) {
  const { t } = useTranslation('account')
  const [draft, setDraft] = useState('')
  const ready = draft.trim().length >= MIN_REPLY && !sending

  const send = (e?: FormEvent) => {
    e?.preventDefault()
    const body = draft.trim()
    if (body.length < MIN_REPLY || sending) {
      buzz()
      return
    }
    tick()
    setDraft('')
    onSend(body, () => setDraft(body))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send()
  }

  return (
    <BottomBar>
      <form onSubmit={send} className="flex items-end gap-2">
        <label htmlFor="ticket-reply" className="sr-only">
          {t('ticket.reply')}
        </label>
        <textarea
          id="ticket-reply"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          maxLength={MAX_REPLY}
          rows={1}
          placeholder={t('ticket.placeholder')}
          className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-[22px] border border-zinc-200 bg-white px-4 py-2.5 text-[15px] leading-snug text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-4 focus:ring-zinc-900/[0.06] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-600 dark:focus:border-zinc-600 dark:focus:ring-white/[0.06]"
        />
        <button
          type="submit"
          disabled={!ready}
          aria-label={t('ticket.send')}
          className={cn(
            'inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 ease-out-quint active:scale-90 active:duration-0',
            ready ? 'bg-brand text-sprout dark:bg-sprout dark:text-forest-950' : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-600',
          )}
        >
          <ArrowUp className="size-5" strokeWidth={2.25} />
        </button>
      </form>
    </BottomBar>
  )
}

function TicketBody({ ticket }: { ticket: Ticket }) {
  const { t } = useTranslation('account')
  const reduced = useReducedMotion()
  const reply = useReplyTicket(ticket.id)

  // Optimistic: the in-flight reply renders immediately and is swapped for the server copy on refetch.
  const pending = reply.isPending ? reply.variables : undefined
  const messages: ThreadMessage[] = pending ? [...ticket.messages, { from: 'me', body: pending, at: new Date().toISOString(), pending: true }] : ticket.messages

  useEffect(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
  }, [messages.length, reduced])

  const send = (body: string, onFail: () => void) =>
    reply.mutate(body, {
      onError: () => {
        buzz()
        onFail()
        toast.error(t('ticket.failed'))
      },
    })

  return (
    <>
      <motion.div {...enter(0)}>
        <Summary ticket={ticket} />
      </motion.div>
      <motion.div {...enter(1)}>
        <Thread messages={messages} />
      </motion.div>
      {ticket.status === 'resolved' && <p className="indic-relax px-1 text-center text-[13px] text-zinc-500 dark:text-zinc-400">{t('ticket.resolvedNote')}</p>}
      <Composer sending={reply.isPending} onSend={send} />
    </>
  )
}

export function TicketPage() {
  const { t } = useTranslation('account')
  const { ticketId = '' } = useParams()
  const { data: ticket, isPending, isError, refetch } = useTicket(ticketId)

  return (
    <Page className="pb-32">
      <PageHeader
        title={ticket ? ticket.id : t('ticket.title')}
        backTo="/app/account/support"
        trailing={
          ticket && (
            <Badge tone={TICKET_STATUS_TONE[ticket.status]} dot>
              {t(`ticketStatus.${ticket.status}`)}
            </Badge>
          )
        }
      />
      <div className="space-y-5 px-4 pt-2">
        {isPending && (
          <>
            <Skeleton className="h-[84px] rounded-3xl" />
            <Skeleton className="ml-auto h-16 w-3/4 rounded-[20px]" />
            <Skeleton className="h-20 w-4/5 rounded-[20px]" />
          </>
        )}
        {isError && <LoadError onRetry={() => refetch()} />}
        {ticket === null && (
          <Card>
            <EmptyState
              icon={<SearchX />}
              title={t('ticket.notFound')}
              body={t('ticket.notFoundBody')}
              action={
                <ButtonLink to="/app/account/support" replace variant="secondary" size="sm">
                  {t('ticket.backToSupport')}
                </ButtonLink>
              }
            />
          </Card>
        )}
        {ticket && <TicketBody ticket={ticket} />}
      </div>
    </Page>
  )
}
