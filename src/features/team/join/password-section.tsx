import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Field, TextInput } from '@/components/ui/field'
import { IconButton } from '@/components/ui/icon-button'
import { Sheet } from '@/components/ui/sheet'
import { PASSWORD_MIN } from '@/services/api'
import type { DraftField } from './form'
import { FormSection, type SectionProps } from './form-section'

function PasswordInput({ field, label, hint, props }: { field: Extract<DraftField, 'password' | 'confirmPassword'>; label: string; hint?: string; props: SectionProps }) {
  const { t } = useTranslation('team')
  const [shown, setShown] = useState(false)
  const { draft, update, touch, error } = props
  return (
    <Field label={label} required hint={hint} error={error(field)}>
      {(id, describedBy) => (
        <TextInput
          id={id}
          aria-describedby={describedBy}
          aria-required
          invalid={Boolean(error(field))}
          type={shown ? 'text' : 'password'}
          value={draft[field]}
          onChange={(e) => update({ [field]: e.target.value })}
          onBlur={() => touch(field)}
          autoComplete="new-password"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={64}
          data-field={field}
          trailing={
            <IconButton
              label={shown ? t('join.password.hide') : t('join.password.show')}
              icon={shown ? <EyeOff className="size-5" strokeWidth={1.75} /> : <Eye className="size-5" strokeWidth={1.75} />}
              onClick={() => setShown((s) => !s)}
              className="text-forest-700 dark:text-forest-500"
            />
          }
        />
      )}
    </Field>
  )
}

/** Portal REGISTER › Your Password, then "I Accept Privacy Policy (Read)". */
export function PasswordSection(props: SectionProps) {
  const { t } = useTranslation('team')
  const [policyOpen, setPolicyOpen] = useState(false)
  const { draft, update, error } = props
  return (
    <>
      <FormSection icon={LockKeyhole} title={t('join.password.title')}>
        <PasswordInput field="password" label={t('join.password.password')} hint={t('join.password.hint', { min: PASSWORD_MIN })} props={props} />
        <PasswordInput field="confirmPassword" label={t('join.password.confirm')} props={props} />
      </FormSection>

      <div className="px-1">
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-zinc-800 dark:text-zinc-200">
            <input
              type="checkbox"
              checked={draft.acceptPrivacy}
              onChange={(e) => update({ acceptPrivacy: e.target.checked })}
              aria-required
              aria-invalid={Boolean(error('acceptPrivacy')) || undefined}
              className="size-5 rounded accent-forest-700"
              data-field="acceptPrivacy"
            />
            <span>
              {t('join.privacy.accept')}
              <span aria-hidden className="text-rose-600 dark:text-rose-400">
                {' *'}
              </span>
            </span>
          </label>
          <button type="button" onClick={() => setPolicyOpen(true)} className="min-h-11 text-[15px] font-medium text-forest-700 underline-offset-4 hover:underline dark:text-forest-500">
            {t('join.privacy.read')}
          </button>
        </div>
        {error('acceptPrivacy') && (
          <p role="alert" className="px-1 text-[13px] text-rose-600 dark:text-rose-400">
            {error('acceptPrivacy')}
          </p>
        )}
      </div>

      <Sheet
        open={policyOpen}
        onOpenChange={setPolicyOpen}
        title={t('join.privacy.title')}
        footer={
          <Button variant="secondary" size="lg" className="w-full" onClick={() => setPolicyOpen(false)}>
            {t('common:actions.close')}
          </Button>
        }
      >
        <div className="indic-relax space-y-3 px-5 pb-2 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
          <p>{t('join.privacy.body1')}</p>
          <p>{t('join.privacy.body2')}</p>
        </div>
      </Sheet>
    </>
  )
}
