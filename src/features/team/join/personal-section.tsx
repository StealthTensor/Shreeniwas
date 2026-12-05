import { UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Field, Select, TextInput } from '@/components/ui/field'
import { COUNTRIES } from '@/data/india'
import { cn } from '@/lib/cn'
import { GENDERS, MIN_JOIN_AGE, TITLES } from '@/services/api'
import { DateSelect, yearRange } from './date-select'
import { FormSection, type SectionProps } from './form-section'

const THIS_YEAR = new Date().getFullYear()
const DOB_YEARS = yearRange(THIS_YEAR - MIN_JOIN_AGE, THIS_YEAR - 100)

/** Portal REGISTER › Your Personal Details. */
export function PersonalSection({ draft, update, touch, error }: SectionProps) {
  const { t } = useTranslation('team')
  return (
    <FormSection icon={UserRound} title={t('join.personal.title')}>
      <Field label={t('join.personal.titleField')} required error={error('title')}>
        {(id, describedBy) => (
          <Select id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('title'))} value={draft.title} onChange={(e) => update({ title: e.target.value })} onBlur={() => touch('title')} data-field="title">
            <option value="">{t('join.personal.selectTitle')}</option>
            {TITLES.map((v) => (
              <option key={v} value={v}>
                {t(`join.personal.titles.${v}`)}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <fieldset>
        <legend className="px-1 text-sm font-medium text-zinc-800 dark:text-zinc-200">
          {t('join.personal.gender')}
          <span aria-hidden className="text-rose-600 dark:text-rose-400">
            {' *'}
          </span>
        </legend>
        <div role="radiogroup" aria-required className="mt-1.5 flex flex-wrap gap-2" data-field="gender" tabIndex={-1}>
          {GENDERS.map((g) => {
            const on = draft.gender === g
            return (
              <label
                key={g}
                className={cn(
                  'flex h-11 cursor-pointer items-center gap-2 rounded-2xl border px-3.5 text-[15px] transition-colors duration-150 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-zinc-900/[0.06]',
                  on ? 'border-forest-700 bg-forest-50 font-medium text-forest-800 dark:border-forest-500 dark:bg-forest-500/10 dark:text-forest-300' : 'border-zinc-200 bg-white text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300',
                )}
              >
                <input type="radio" name="gender" value={g} checked={on} onChange={() => update({ gender: g })} onBlur={() => touch('gender')} className="size-4 accent-forest-700" />
                {t(`join.personal.genders.${g}`)}
              </label>
            )
          })}
        </div>
        {error('gender') && (
          <p role="alert" className="mt-1.5 px-1 text-[13px] text-rose-600 dark:text-rose-400">
            {error('gender')}
          </p>
        )}
      </fieldset>

      <Field label={t('join.personal.firstName')} required error={error('firstName')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('firstName'))} value={draft.firstName} onChange={(e) => update({ firstName: e.target.value })} onBlur={() => touch('firstName')} autoComplete="off" autoCapitalize="words" enterKeyHint="next" data-field="firstName" />
        )}
      </Field>
      <Field label={t('join.personal.lastName')} required error={error('lastName')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('lastName'))} value={draft.lastName} onChange={(e) => update({ lastName: e.target.value })} onBlur={() => touch('lastName')} autoComplete="off" autoCapitalize="words" enterKeyHint="next" data-field="lastName" />
        )}
      </Field>

      <Field label={t('join.personal.dob')} required error={error('dob')}>
        {(id, describedBy) => (
          <DateSelect id={id} describedBy={describedBy} value={draft.dob} onChange={(dob) => update({ dob })} onBlur={() => touch('dob')} invalid={Boolean(error('dob'))} years={DOB_YEARS} field="dob" />
        )}
      </Field>

      <Field label={t('join.personal.email')} error={error('email')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} invalid={Boolean(error('email'))} value={draft.email} onChange={(e) => update({ email: e.target.value })} onBlur={() => touch('email')} type="email" inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck={false} data-field="email" />
        )}
      </Field>

      <Field label={t('join.personal.phone')} required hint={t('join.personal.phoneHint')} error={error('phone')}>
        {(id, describedBy) => (
          <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-2">
            <Select aria-label={t('join.address.country')} value="IN" onChange={() => undefined}>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.dial} - {c.name}
                </option>
              ))}
            </Select>
            <TextInput
              id={id}
              aria-describedby={describedBy}
              aria-required
              invalid={Boolean(error('phone'))}
              value={draft.phone}
              onChange={(e) => update({ phone: e.target.value.replace(/\D/g, '').slice(0, 10) })}
              onBlur={() => touch('phone')}
              className="tabular-nums"
              inputMode="numeric"
              autoComplete="off"
              maxLength={10}
              data-field="phone"
            />
          </div>
        )}
      </Field>
    </FormSection>
  )
}
