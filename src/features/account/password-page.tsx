import { Eye, EyeOff, KeyRound, Lightbulb } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, TextInput } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { buzz } from '@/lib/haptics'
import { enter } from '@/lib/motion'
import { ApiError, PASSWORD_MIN, changePasswordSchema } from '@/services/api'
import { useChangePassword } from '@/services/queries'

type Key = 'oldPassword' | 'newPassword' | 'confirmPassword'
type Values = Record<Key, string>
type Errors = Partial<Record<Key, string>>

const FIELDS: readonly { key: Key; autoComplete: string }[] = [
  { key: 'oldPassword', autoComplete: 'current-password' },
  { key: 'newPassword', autoComplete: 'new-password' },
  { key: 'confirmPassword', autoComplete: 'new-password' },
]
const KNOWN = new Set(['old_required', 'too_short', 'too_long', 'mismatch', 'same_as_old', 'wrong_old'])
const EMPTY: Values = { oldPassword: '', newPassword: '', confirmPassword: '' }

/** Schema issues arrive as codes; the first one per field becomes words in the current language. */
function validate(values: Values, message: (code: string) => string): Errors {
  const parsed = changePasswordSchema.safeParse(values)
  if (parsed.success) return {}
  return parsed.error.issues.reduce<Errors>((acc, issue) => {
    const key = issue.path[0] as Key | undefined
    if (!key || acc[key]) return acc
    return { ...acc, [key]: message(KNOWN.has(issue.message) ? issue.message : 'invalid') }
  }, {})
}

function PasswordField({
  name,
  value,
  error,
  autoComplete,
  onChange,
  onBlur,
}: {
  name: Key
  value: string
  error: string | null
  autoComplete: string
  onChange: (v: string) => void
  onBlur: () => void
}) {
  const { t } = useTranslation('account')
  const [visible, setVisible] = useState(false)
  return (
    <Field label={t(`password.${name}`)} error={error} hint={name === 'newPassword' ? t('password.hint', { min: PASSWORD_MIN }) : undefined}>
      {(id, describedBy) => (
        <TextInput
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          aria-describedby={describedBy}
          invalid={Boolean(error)}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          autoComplete={autoComplete}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={64}
          trailing={
            <IconButton
              size="sm"
              label={t(visible ? 'password.hide' : 'password.show')}
              aria-pressed={visible}
              icon={visible ? <EyeOff className="size-[18px]" strokeWidth={1.75} /> : <Eye className="size-[18px]" strokeWidth={1.75} />}
              onClick={() => setVisible((v) => !v)}
            />
          }
        />
      )}
    </Field>
  )
}

/** Portal › My Account › Change Password: Old / New / Confirm, same credential as the website. */
export function PasswordPage() {
  const { t } = useTranslation('account')
  const navigate = useNavigate()
  const change = useChangePassword()
  const [values, setValues] = useState<Values>(EMPTY)
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState<Errors>({})

  const errors: Errors = { ...validate(values, (code) => t(`password.errors.${code}`, { min: PASSWORD_MIN })), ...serverError }
  const show = (k: Key) => ((submitted || touched[k]) && errors[k]) || null
  const complete = values.oldPassword !== '' && values.newPassword !== '' && values.confirmPassword !== ''

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length > 0) {
      buzz()
      return
    }
    change.mutate(values, {
      onSuccess: () => {
        toast.success(t('password.changed'))
        navigate('/app/account', { replace: true })
      },
      onError: (err) => {
        buzz()
        if (err instanceof ApiError && err.code === 'wrong_old') setServerError({ oldPassword: t('password.errors.wrong_old') })
        else toast.error(t('common:errors.genericTitle'), { description: t('common:errors.genericBody') })
      },
    })
  }

  return (
    <Page className="pb-32">
      <PageHeader title={t('password.title')} backTo="/app/account" large subtitle={t('password.subtitle')} />
      <form id="password-form" onSubmit={submit} noValidate className="space-y-4 px-4 pt-2">
        <motion.div {...enter(0)}>
          <Card pad="lg" className="space-y-5">
            {FIELDS.map((f) => (
              <PasswordField
                key={f.key}
                name={f.key}
                value={values[f.key]}
                error={show(f.key)}
                autoComplete={f.autoComplete}
                onChange={(v) => {
                  setValues((s) => ({ ...s, [f.key]: v }))
                  if (f.key === 'oldPassword') setServerError({})
                }}
                onBlur={() => setTouched((s) => ({ ...s, [f.key]: true }))}
              />
            ))}
          </Card>
        </motion.div>

        <motion.div {...enter(1)} className="space-y-3 px-1">
          <p className="indic-relax flex items-start gap-2.5 text-[13px] text-zinc-600 dark:text-zinc-400">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" strokeWidth={1.75} />
            <span>{t('password.tip')}</span>
          </p>
          <p className="indic-relax flex items-start gap-2.5 text-[13px] text-zinc-500 dark:text-zinc-400">
            <KeyRound className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            <span>{t('password.website')}</span>
          </p>
        </motion.div>
      </form>

      <BottomBar>
        <Button type="submit" form="password-form" variant="brand" size="lg" block loading={change.isPending} disabled={!complete}>
          {t('password.submit')}
        </Button>
      </BottomBar>
    </Page>
  )
}
