import { MapPin } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Field, Select, Textarea, TextInput } from '@/components/ui/field'
import { COUNTRIES, INDIAN_STATES, stateByCode } from '@/data/india'
import { FormSection, type SectionProps } from './form-section'

/** Portal REGISTER › Your Address. City options follow the chosen state. */
export function AddressSection({ draft, update, touch, error }: SectionProps) {
  const { t } = useTranslation('team')
  const cities = stateByCode(draft.state)?.cities ?? []
  return (
    <FormSection icon={MapPin} title={t('join.address.title')}>
      <Field label={t('join.address.address')} required error={error('address')}>
        {(id, describedBy) => (
          <Textarea id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('address'))} value={draft.address} onChange={(e) => update({ address: e.target.value })} onBlur={() => touch('address')} rows={2} className="min-h-20" maxLength={200} data-field="address" />
        )}
      </Field>
      <Field label={t('join.address.landmark')} required error={error('landmark')}>
        {(id, describedBy) => (
          <Textarea id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('landmark'))} value={draft.landmark} onChange={(e) => update({ landmark: e.target.value })} onBlur={() => touch('landmark')} rows={2} className="min-h-20" maxLength={120} data-field="landmark" />
        )}
      </Field>
      <Field label={t('join.address.pincode')} required error={error('pincode')}>
        {(id, describedBy) => (
          <TextInput id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('pincode'))} value={draft.pincode} onChange={(e) => update({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} onBlur={() => touch('pincode')} inputMode="numeric" maxLength={6} className="tabular-nums" autoComplete="off" data-field="pincode" />
        )}
      </Field>
      <Field label={t('join.address.country')} required error={error('country')}>
        {(id, describedBy) => (
          <Select id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('country'))} value={draft.country} onChange={(e) => update({ country: e.target.value })} onBlur={() => touch('country')} data-field="country">
            <option value="">{t('join.address.selectCountry')}</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={t('join.address.state')} required error={error('state')}>
        {(id, describedBy) => (
          <Select id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('state'))} value={draft.state} onChange={(e) => update({ state: e.target.value, city: '' })} onBlur={() => touch('state')} data-field="state">
            <option value="">{t('join.address.selectState')}</option>
            {INDIAN_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field label={t('join.address.city')} required error={error('city')}>
        {(id, describedBy) => (
          <Select id={id} aria-describedby={describedBy} aria-required invalid={Boolean(error('city'))} value={draft.city} onChange={(e) => update({ city: e.target.value })} onBlur={() => touch('city')} disabled={cities.length === 0} data-field="city">
            <option value="">{t('join.address.selectCity')}</option>
            {cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </FormSection>
  )
}
