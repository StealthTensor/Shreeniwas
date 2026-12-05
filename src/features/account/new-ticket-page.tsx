import { Send } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Field, TextInput, Textarea } from '@/components/ui/field'
import { cn } from '@/lib/cn'
import { buzz } from '@/lib/haptics'
import { enter } from '@/lib/motion'
import { ApiError, ticketSchema } from '@/services/api'
import { useCreateTicket } from '@/services/queries'
import type { TicketCategory } from '@/types/domain'
import { CategoryPicker } from './components/category-picker'
import { isTicketCategory } from './meta'

const SUBJECT_MAX = 80
const BODY_MAX = 1000
/** Counter turns amber once the member is close to the limit. */
const BODY_WARN = 900

type FieldKey = 'category' | 'subject' | 'body'
type Errors = Partial<Record<FieldKey, string>>

const CODES = new Set(['subject_short', 'subject_long', 'body_short', 'body_long'])

function validate(input: { category: TicketCategory | null; subject: string; body: string }, t: (k: string) => string): Errors {
  const errors: Errors = {}
  if (!input.category) errors.category = t('newTicket.errors.category')
  const parsed = ticketSchema.safeParse({ ...input, category: input.category ?? 'other' })
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0]
      if ((key === 'subject' || key === 'body') && !errors[key]) {
        errors[key] = t(`common:validation.${CODES.has(issue.message) ? issue.message : 'invalid'}`)
      }
    }
  }
  return errors
}

export function NewTicketPage() {
  const { t } = useTranslation('account')
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const create = useCreateTicket()
  const preset = params.get('category')

  const [category, setCategory] = useState<TicketCategory | null>(isTicketCategory(preset) ? preset : null)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)

  const errors = validate({ category, subject, body }, t)
  const show = (k: FieldKey) => ((submitted || touched[k]) && errors[k]) || null
  const blur = (k: FieldKey) => setTouched((s) => ({ ...s, [k]: true }))

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    setSubmitted(true)
    if (!category || Object.keys(errors).length > 0) {
      buzz()
      return
    }
    create.mutate(
      { category, subject: subject.trim(), body: body.trim() },
      {
        onSuccess: (ticket) => {
          toast.success(t('newTicket.created', { id: ticket.id }))
          navigate(`/app/account/support/${ticket.id}`, { replace: true })
        },
        onError: (err) => {
          buzz()
          toast.error(err instanceof ApiError && CODES.has(err.code) ? t(`common:validation.${err.code}`) : t('common:errors.genericTitle'))
        },
      },
    )
  }

  return (
    <Page className="pb-32">
      <PageHeader title={t('newTicket.title')} backTo="/app/account/support" large subtitle={t('newTicket.subtitle')} />
      <form id="new-ticket" onSubmit={submit} noValidate className="space-y-6 px-4 pt-2">
        <motion.div {...enter(0)}>
          <CategoryPicker value={category} onChange={setCategory} label={t('newTicket.category')} error={show('category')} />
        </motion.div>

        <motion.div {...enter(1)} className="space-y-5">
          <Field label={t('newTicket.subject')} error={show('subject')}>
            {(id, describedBy) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                invalid={Boolean(show('subject'))}
                value={subject}
                maxLength={SUBJECT_MAX}
                onChange={(e) => setSubject(e.target.value)}
                onBlur={() => blur('subject')}
                placeholder={t('newTicket.subjectPlaceholder')}
                autoComplete="off"
              />
            )}
          </Field>

          <Field label={t('newTicket.body')} error={show('body')} hint={category ? t(`category.${category}.prompt`) : undefined}>
            {(id, describedBy) => (
              <div className="relative">
                <Textarea
                  id={id}
                  aria-describedby={describedBy}
                  invalid={Boolean(show('body'))}
                  value={body}
                  maxLength={BODY_MAX}
                  rows={6}
                  onChange={(e) => setBody(e.target.value)}
                  onBlur={() => blur('body')}
                  placeholder={t('newTicket.bodyPlaceholder')}
                  className="min-h-40 pb-8"
                />
                <span
                  aria-live="polite"
                  className={cn(
                    'pointer-events-none absolute right-4 bottom-2.5 text-xs tabular-nums',
                    body.length >= BODY_WARN ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-400 dark:text-zinc-500',
                  )}
                >
                  {t('newTicket.counter', { count: body.length, max: BODY_MAX })}
                </span>
              </div>
            )}
          </Field>
        </motion.div>

        <motion.p {...enter(2)} className="indic-relax px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
          {t('newTicket.privacy')}
        </motion.p>
      </form>

      <BottomBar>
        <Button type="submit" form="new-ticket" variant="brand" size="lg" block loading={create.isPending} leading={<Send className="size-[18px]" strokeWidth={1.75} />}>
          {t('newTicket.submit')}
        </Button>
      </BottomBar>
    </Page>
  )
}
