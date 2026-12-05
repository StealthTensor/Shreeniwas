import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { BottomBar } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field, Select, TextInput } from '@/components/ui/field'
import { buzz } from '@/lib/haptics'
import { ApiError, nomineeSchema } from '@/services/api'
import { useUpdateNominee } from '@/services/queries'
import type { Nominee } from '@/types/domain'
import { RELATIONS } from '../meta'

type FieldKey = keyof Nominee
type Errors = Partial<Record<FieldKey, string>>

const KNOWN_CODES = new Set(['name_short', 'name_invalid'])

/** Local calendar date (not UTC) — the date picker works in local time. */
function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Schema errors arrive as codes; turn them into words for the current language. */
function validate(values: Nominee, t: (key: string) => string): Errors {
  const errors: Errors = {}
  const parsed = nomineeSchema.safeParse(values)
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as FieldKey | undefined
      if (!key || errors[key]) continue
      if (key === 'dob') errors.dob = t('nominee.errors.dob')
      else if (key === 'name' && issue.code === 'too_big') errors.name = t('nominee.errors.nameLong')
      else errors[key] = t(`common:validation.${KNOWN_CODES.has(issue.message) ? issue.message : 'invalid'}`)
    }
  }
  if (!errors.dob && values.dob > todayIso()) errors.dob = t('nominee.errors.dobFuture')
  return errors
}

interface NomineeFormProps {
  initial: Nominee
  onDone: () => void
}

export function NomineeForm({ initial, onDone }: NomineeFormProps) {
  const { t } = useTranslation('account')
  const update = useUpdateNominee()
  const [values, setValues] = useState<Nominee>(initial)
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)

  const errors = validate(values, t)
  const show = (k: FieldKey) => ((submitted || touched[k]) && errors[k]) || null
  const dirty = values.name.trim() !== initial.name || values.relation !== initial.relation || values.dob !== initial.dob

  const set = <K extends FieldKey>(key: K, value: Nominee[K]) => setValues((v) => ({ ...v, [key]: value }))
  const blur = (key: FieldKey) => setTouched((s) => ({ ...s, [key]: true }))

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length > 0) {
      buzz()
      return
    }
    update.mutate(
      { ...values, name: values.name.trim() },
      {
        onSuccess: () => {
          toast.success(t('nominee.saved'))
          onDone()
        },
        onError: (err) => {
          buzz()
          toast.error(err instanceof ApiError ? t(`common:validation.${KNOWN_CODES.has(err.code) ? err.code : 'invalid'}`) : t('common:errors.genericTitle'))
        },
      },
    )
  }

  return (
    <form id="nominee-form" onSubmit={submit} noValidate>
      <Card pad="lg" className="space-y-5">
        <Field label={t('nominee.name')} error={show('name')}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              aria-describedby={describedBy}
              invalid={Boolean(show('name'))}
              value={values.name}
              onChange={(e) => set('name', e.target.value)}
              onBlur={() => blur('name')}
              autoComplete="off"
              autoCapitalize="words"
              maxLength={60}
              placeholder={t('nominee.namePlaceholder')}
            />
          )}
        </Field>
        <Field label={t('nominee.relation')} error={show('relation')}>
          {(id, describedBy) => (
            <Select id={id} aria-describedby={describedBy} value={values.relation} onChange={(e) => set('relation', e.target.value as Nominee['relation'])}>
              {RELATIONS.map((r) => (
                <option key={r} value={r}>
                  {t(`relation.${r}`)}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label={t('nominee.dob')} error={show('dob')}>
          {(id, describedBy) => (
            <TextInput
              id={id}
              type="date"
              aria-describedby={describedBy}
              invalid={Boolean(show('dob'))}
              value={values.dob}
              max={todayIso()}
              onChange={(e) => set('dob', e.target.value)}
              onBlur={() => blur('dob')}
            />
          )}
        </Field>
      </Card>
      {submitted && Object.keys(errors).length > 0 && (
        <p role="alert" className="mt-3 px-1 text-[13px] text-rose-600 dark:text-rose-400">
          {t('nominee.errors.summary')}
        </p>
      )}

      <BottomBar>
        <div className="flex gap-2.5">
          <Button variant="secondary" size="lg" className="flex-1" onClick={onDone} disabled={update.isPending}>
            {t('common:actions.cancel')}
          </Button>
          <Button type="submit" form="nominee-form" variant="brand" size="lg" className="flex-1" loading={update.isPending} disabled={!dirty}>
            {t('common:actions.save')}
          </Button>
        </div>
      </BottomBar>
    </form>
  )
}
