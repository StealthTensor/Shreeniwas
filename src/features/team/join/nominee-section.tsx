import { HeartHandshake } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Field, Select, TextInput } from '@/components/ui/field'
import { RELATIONS } from '@/services/api'
import { DateSelect, yearRange } from './date-select'
import { FormSection, type SectionProps } from './form-section'

const THIS_YEAR = new Date().getFullYear()
const NOMINEE_YEARS = yearRange(THIS_YEAR, THIS_YEAR - 100)

/** Portal REGISTER › Nominee Details (optional, as on the portal). */
export function NomineeSection({ draft, update, touch, error }: SectionProps) {
  const { t } = useTranslation('team')
  return (
    <FormSection icon={HeartHandshake} title={t('join.nominee.title')}>
      <Field label={t('join.nominee.name')} error={error('nomineeName')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} invalid={Boolean(error('nomineeName'))} value={draft.nomineeName} onChange={(e) => update({ nomineeName: e.target.value })} onBlur={() => touch('nomineeName')} autoComplete="off" autoCapitalize="words" data-field="nomineeName" />
        )}
      </Field>
      <Field label={t('join.nominee.dob')} error={error('nomineeDob')}>
        {(id, describedBy) => (
          <DateSelect id={id} describedBy={describedBy} value={draft.nomineeDob} onChange={(nomineeDob) => update({ nomineeDob: nomineeDob === '--' ? '' : nomineeDob })} onBlur={() => touch('nomineeDob')} invalid={Boolean(error('nomineeDob'))} years={NOMINEE_YEARS} field="nomineeDob" />
        )}
      </Field>
      <Field label={t('join.nominee.relation')} error={error('nomineeRelation')}>
        {(id, describedBy) => (
          <Select id={id} aria-describedby={describedBy} invalid={Boolean(error('nomineeRelation'))} value={draft.nomineeRelation} onChange={(e) => update({ nomineeRelation: e.target.value })} onBlur={() => touch('nomineeRelation')} data-field="nomineeRelation">
            <option value="">{t('join.nominee.selectRelation')}</option>
            {RELATIONS.map((r) => (
              <option key={r} value={r}>
                {t(`account:relation.${r}`)}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </FormSection>
  )
}
