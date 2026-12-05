import { ArrowLeft, ArrowRightLeft, KeyRound, Languages, LockKeyhole, MessageSquareText, ShieldCheck, UserRound } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { BrandLogo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { Field, TextInput } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { OtpInput } from '@/components/ui/otp-input'
import { Segmented } from '@/components/ui/segmented'
import { LANGUAGES } from '@/i18n/languages'
import { buzz } from '@/lib/haptics'
import { EASE_OUT } from '@/lib/motion'
import { ApiError, DEMO_OTP, SAMPLE_PASSWORD, api } from '@/services/api'
import { usePrefs } from '@/state/prefs'
import { useSession } from '@/state/session'
import { LanguageSheet } from './language-sheet'

const DEMO_ID = 'SI8041203'
const DEMO_PHONE_MASKED = '+91 ••••• •3210'
const RESEND_SECONDS = 30

type Step = 'id' | 'otp'
type Mode = 'password' | 'otp'

function errorKey(e: unknown): string {
  return e instanceof ApiError ? e.code : 'unknown_member'
}

export function LoginPage() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const signIn = useSession((s) => s.signIn)
  const language = usePrefs((s) => s.language)
  const [langOpen, setLangOpen] = useState(false)

  const [step, setStep] = useState<Step>('id')
  const [memberId, setMemberId] = useState(DEMO_ID)
  const [otp, setOtp] = useState('')
  const [mode, setMode] = useState<Mode>('password')
  const [password, setPassword] = useState(SAMPLE_PASSWORD)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [resendIn, setResendIn] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (step !== 'otp' || resendIn <= 0) return
    const id = window.setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => window.clearTimeout(id)
  }, [step, resendIn])

  const goOtp = (id: string) => {
    setMemberId(id)
    setError(null)
    setOtp('')
    setResendIn(RESEND_SECONDS)
    setStep('otp')
  }

  const submitId = (e?: FormEvent) => {
    e?.preventDefault()
    const id = memberId.trim()
    if (!id) {
      setError(t('login.errors.empty'))
      buzz()
      return
    }
    if (mode === 'otp') {
      goOtp(id)
      return
    }
    if (!password) {
      setError(t('login.errors.emptyPassword'))
      buzz()
      return
    }
    void passwordSignIn(id)
  }

  const passwordSignIn = async (id: string) => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await api.signInWithPassword({ memberId: id, password })
      signIn(res.memberId)
      navigate('/app/home', { replace: true })
    } catch (err) {
      setError(t(`login.errors.${errorKey(err)}`))
      buzz()
    } finally {
      setBusy(false)
    }
  }

  const verify = async (code: string) => {
    if (code.length !== 6 || busy) return
    setBusy(true)
    setError(null)
    try {
      const res = await api.signIn({ memberId, otp: code })
      signIn(res.memberId)
      navigate('/app/home', { replace: true })
    } catch (err) {
      const key = errorKey(err)
      setError(t(`login.errors.${key}`))
      buzz()
      if (key === 'unknown_member') setStep('id')
      else setOtp('')
    } finally {
      setBusy(false)
    }
  }

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0]

  return (
    <main className="flex min-h-dvh flex-col">
      <div className="flex items-center justify-between px-2 pt-[max(env(safe-area-inset-top),8px)]">
        <IconButton
          label={t('common:actions.back')}
          icon={<ArrowLeft className="size-5" strokeWidth={1.75} />}
          onClick={() => (step === 'otp' ? setStep('id') : navigate('/welcome'))}
        />
        <button
          type="button"
          onClick={() => setLangOpen(true)}
          className="mr-2 inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300"
        >
          <Languages className="size-4" strokeWidth={1.75} />
          <span lang={current.code}>{current.native}</span>
        </button>
      </div>

      <div className="flex-1 px-5 pt-6">
        <BrandLogo className="w-[150px]" />
        <AnimatePresence mode="wait" initial={false}>
          {step === 'id' ? (
            <motion.form
              key="id"
              onSubmit={submitId}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="mt-7"
              noValidate
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{t('login.title')}</h1>
              <div className="mt-5 flex gap-3 rounded-2xl border border-forest-200 bg-forest-50 px-4 py-3">
                <ArrowRightLeft className="mt-0.5 size-[18px] shrink-0 text-forest-700" strokeWidth={1.75} />
                <div className="indic-relax text-[13px] leading-snug text-forest-900">
                  <p className="font-semibold">{t('login.migrate.title')}</p>
                  <p className="mt-0.5">{t('login.migrate.body')}</p>
                </div>
              </div>

              <Segmented<Mode>
                label={t('login.mode.label')}
                value={mode}
                onChange={(m) => {
                  setMode(m)
                  setError(null)
                }}
                options={[
                  { value: 'password', label: t('login.mode.password') },
                  { value: 'otp', label: t('login.mode.otp') },
                ]}
                block
                className="mt-5"
              />

              <Field label={t('login.idLabel')} error={mode === 'otp' ? error : null} className="mt-5">
                {(id, describedBy) => (
                  <TextInput
                    id={id}
                    aria-describedby={describedBy}
                    invalid={Boolean(error)}
                    leading={<UserRound />}
                    value={memberId}
                    onChange={(e) => {
                      setMemberId(e.target.value.toUpperCase())
                      setError(null)
                    }}
                    placeholder={t('login.idPlaceholder')}
                    autoCapitalize="characters"
                    autoComplete="username"
                    spellCheck={false}
                    className="h-14 text-base"
                    autoFocus
                  />
                )}
              </Field>

              {mode === 'password' && (
                <Field label={t('login.passwordLabel')} hint={t('login.passwordHint')} error={error} className="mt-4">
                  {(id, describedBy) => (
                    <TextInput
                      id={id}
                      type="password"
                      aria-describedby={describedBy}
                      invalid={Boolean(error)}
                      leading={<KeyRound />}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value)
                        setError(null)
                      }}
                      autoComplete="current-password"
                      className="h-14 text-base"
                    />
                  )}
                </Field>
              )}

              <Button type="submit" variant="brand" size="lg" block className="mt-5" loading={busy && mode === 'password'}>
                {mode === 'password' ? t('login.signIn') : t('login.sendOtp')}
              </Button>

              {mode === 'password' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('otp')
                    setError(null)
                  }}
                  className="mt-3 w-full py-2 text-center text-sm font-medium text-forest-800 underline-offset-4 hover:underline"
                >
                  {t('login.forgot')}
                </button>
              )}

              {mode === 'otp' && (
              <p className="indic-relax mt-5 flex items-start gap-2.5 text-[13px] text-zinc-500 dark:text-zinc-400">
                  <LockKeyhole className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
                  {t('login.noPassword')}
                </p>
              )}
            </motion.form>
          ) : (
            <motion.div
              key="otp"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="mt-7"
            >
              <h1 className="text-[28px] leading-tight font-semibold tracking-tight">{t('login.otpTitle')}</h1>
              <p className="indic-relax mt-2 text-[15px] text-zinc-500 dark:text-zinc-400">
                {t('login.otpSubtitle', { phone: DEMO_PHONE_MASKED })}{' '}
                <button type="button" onClick={() => setStep('id')} className="font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100">
                  {t('login.changeId')}
                </button>
              </p>

              <div className="mt-8">
                <OtpInput label={t('login.otpLabel')} value={otp} onChange={(v) => { setOtp(v); setError(null) }} onComplete={verify} error={Boolean(error)} disabled={busy} autoFocus />
                <AnimatePresence>
                  {error && (
                    <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2.5 px-1 text-[13px] text-rose-600 dark:text-rose-400" role="alert">
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOtp(DEMO_OTP)
                  void verify(DEMO_OTP)
                }}
                className="mt-5 flex w-full items-center justify-between rounded-2xl border border-forest-200 bg-forest-50 px-4 py-3 text-left transition-colors hover:bg-forest-100"
              >
                <span className="flex items-center gap-2 text-[13px] font-medium text-forest-800"><MessageSquareText className="size-4" strokeWidth={1.75} />{t('login.demoHint')}</span>
                <span className="font-mono text-base font-medium tracking-[0.3em] text-zinc-900 dark:text-zinc-100">{DEMO_OTP}</span>
              </button>

              <Button variant="brand" size="lg" block className="mt-5" disabled={otp.length !== 6} loading={busy} onClick={() => verify(otp)}>
                {t('login.verify')}
              </Button>

              <div className="mt-4 text-center text-sm">
                {resendIn > 0 ? (
                  <span className="text-zinc-400 tabular-nums">{t('login.resendIn', { seconds: resendIn })}</span>
                ) : (
                  <button type="button" onClick={() => setResendIn(RESEND_SECONDS)} className="font-medium text-zinc-900 dark:text-zinc-100">
                    {t('login.resend')}
                  </button>
                )}
              </div>

              <p className="indic-relax mt-6 flex items-start gap-2.5 text-[13px] text-zinc-500 dark:text-zinc-400">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
                {t('login.secure')}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="px-6 pt-6 pb-[max(env(safe-area-inset-bottom),20px)] text-center text-[11px] text-zinc-400 dark:text-zinc-500">{t('login.footnote')}</p>
      <LanguageSheet open={langOpen} onOpenChange={setLangOpen} />
    </main>
  )
}
