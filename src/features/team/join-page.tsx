import { UserPlus, Users } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { cardSurface } from '@/components/ui/card'
import { buzz } from '@/lib/haptics'
import { cn } from '@/lib/cn'
import { EASE_OUT } from '@/lib/motion'
import { PASSWORD_MIN } from '@/services/api'
import { useRegisterMember } from '@/services/queries'
import { useSession } from '@/state/session'
import { AddressSection } from './join/address-section'
import { fieldError, firstInvalid, initialDraft, toInput, type DraftField, type JoinDraft, type StageId } from './join/form'
import { NomineeSection } from './join/nominee-section'
import { PasswordSection } from './join/password-section'
import { PersonalSection } from './join/personal-section'
import { SponsorSection } from './join/sponsor-section'
import { SuccessView, type JoinResult } from './join/success-view'
import { useLookup } from './join/use-lookup'
import { apiErrorKey } from './lib/validation'

/** Moves focus (and the view) to a field; groups like Date Of Birth focus their first control. */
function focusField(field: DraftField) {
  const el = document.querySelector<HTMLElement>(`[data-field="${field}"]`)
  if (!el) return
  const target = el.matches('input, select, textarea') ? el : (el.querySelector<HTMLElement>('input, select, textarea') ?? el)
  target.focus({ preventScroll: true })
  target.scrollIntoView({ block: 'center', behavior: 'smooth' })
}

/**
 * Portal › Sign Up › REGISTER, same fields in the same order. Sponsor Information + Continue
 * first; the stage lives in the URL (?step=2) so Android's back gesture returns to it.
 */
export function JoinPage() {
  const { t } = useTranslation('team')
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const selfId = useSession((s) => s.memberId) ?? ''
  const register = useRegisterMember()

  const [draft, setDraft] = useState<JoinDraft>(() => initialDraft(selfId, params))
  const [touched, setTouched] = useState<Partial<Record<DraftField, boolean>>>({})
  const [attempted, setAttempted] = useState<readonly StageId[]>([])
  const [result, setResult] = useState<JoinResult | null>(null)
  const [announce, setAnnounce] = useState('')

  const sponsor = useLookup(draft.sponsorMemberId)
  const sponsorReady = firstInvalid('sponsor', draft) === null && sponsor.found !== null
  const stage: StageId = params.get('step') === '2' && sponsorReady ? 'details' : 'sponsor'

  const update = (patch: Partial<JoinDraft>) => {
    setDraft((d) => ({ ...d, ...patch }))
    if (register.isError) register.reset()
  }
  const touch = (field: DraftField) => setTouched((s) => ({ ...s, [field]: true }))
  const error = (field: DraftField): string | null => {
    if (!touched[field] && !attempted.includes(stage)) return null
    const key = fieldError(field, draft)
    return key ? t(key, { min: PASSWORD_MIN }) : null
  }
  const sectionProps = { draft, update, touch, error }

  const refuse = (field: DraftField | null, message: string) => {
    setAttempted((a) => (a.includes(stage) ? a : [...a, stage]))
    setAnnounce(message)
    buzz()
    if (field) focusField(field)
  }

  const next = () => {
    const bad = firstInvalid('sponsor', draft)
    if (bad) return refuse(bad, t(fieldError(bad, draft) ?? 'common:validation.invalid'))
    if (!sponsor.found) return refuse('sponsorMemberId', t('join.sponsor.notFound'))
    setAnnounce('')
    setParams((prev) => {
      const nextParams = new URLSearchParams(prev)
      nextParams.set('step', '2')
      return nextParams
    })
    window.scrollTo({ top: 0 })
  }

  const backToSponsor = () => {
    if (window.history.state?.idx > 0) navigate(-1)
    else setParams({}, { replace: true })
  }

  const submit = () => {
    const bad = firstInvalid('details', draft)
    if (bad) return refuse(bad, t(fieldError(bad, draft) ?? 'common:validation.invalid', { min: PASSWORD_MIN }))
    const input = toInput(draft)
    if (!input) return refuse(null, t('common:validation.invalid'))
    register.mutate(input, {
      onSuccess: (res) => {
        setResult(res)
        setParams({}, { replace: true })
        window.scrollTo({ top: 0 })
      },
      onError: () => buzz(),
    })
  }

  const reset = () => {
    setResult(null)
    setDraft(initialDraft(selfId, new URLSearchParams()))
    setTouched({})
    setAttempted([])
    register.reset()
    setParams({}, { replace: true })
  }

  return (
    <Page className="pb-36">
      <PageHeader title={t('join.heading')} backTo="/app/team" />
      <p role="alert" className="sr-only">
        {announce}
      </p>

      {result ? (
        <>
          <SuccessView result={result} />
          <BottomBar className="grid grid-cols-2 gap-2.5">
            <Button variant="secondary" size="lg" onClick={reset} leading={<UserPlus className="size-5" strokeWidth={1.75} />}>
              {t('join.success.another')}
            </Button>
            <Button variant="brand" size="lg" onClick={() => navigate('/app/team')} leading={<Users className="size-5" strokeWidth={1.75} />}>
              {t('join.success.viewTeam')}
            </Button>
          </BottomBar>
        </>
      ) : (
        <>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage}
              initial={{ opacity: 0, x: stage === 'details' ? 24 : -24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: stage === 'details' ? -24 : 24 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
              className="space-y-4 px-4 pt-3"
            >
              {stage === 'sponsor' ? (
                <SponsorSection {...sectionProps} sponsor={sponsor} showLookupErrors={attempted.includes('sponsor') || Boolean(touched.sponsorMemberId)} />
              ) : (
                <>
                  <SponsorSummary name={sponsor.found?.name ?? ''} memberId={draft.sponsorMemberId} side={draft.side} onChange={backToSponsor} />
                  <PersonalSection {...sectionProps} />
                  <AddressSection {...sectionProps} />
                  <NomineeSection {...sectionProps} />
                  <PasswordSection {...sectionProps} />
                  {register.isError && (
                    <p role="alert" className="rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                      {t(apiErrorKey(register.error))}
                    </p>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <BottomBar>
            {stage === 'sponsor' ? (
              <Button variant="primary" size="lg" className="w-full" onClick={next} disabled={sponsor.loading}>
                {t('common:actions.continue')}
              </Button>
            ) : (
              <Button variant="brand" size="lg" className="w-full" loading={register.isPending} onClick={submit}>
                {t('join.register')}
              </Button>
            )}
          </BottomBar>
        </>
      )}
    </Page>
  )
}

/** Stage two keeps the sponsor and position in view, with a way back to change them. */
function SponsorSummary({ name, memberId, side, onChange }: { name: string; memberId: string; side: JoinDraft['side']; onChange: () => void }) {
  const { t } = useTranslation('team')
  return (
    <div className={cn(cardSurface, 'flex items-center gap-3 px-4 py-3')}>
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-medium text-zinc-500 dark:text-zinc-400">{t('join.sponsor.title')}</p>
        <p className="truncate text-[15px] font-semibold text-zinc-900 dark:text-zinc-50">{name.toUpperCase()}</p>
        <p className="text-[13px] text-zinc-500 dark:text-zinc-400">
          <span className="font-mono">{memberId}</span> · {t(`join.sponsor.positions.${side}`)}
        </p>
      </div>
      <Button variant="secondary" size="sm" onClick={onChange}>
        {t('join.sponsor.change')}
      </Button>
    </div>
  )
}
