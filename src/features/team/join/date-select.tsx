import { useTranslation } from 'react-i18next'
import { Select } from '@/components/ui/field'

interface DateSelectProps {
  id: string
  describedBy: string | undefined
  /** `Y-M-D`; any part may be empty while the member is still choosing. */
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  invalid: boolean
  /** Newest selectable year first, oldest last. */
  years: readonly number[]
  field: string
}

const pad = (n: string) => (n ? n.padStart(2, '0') : '')

/** The portal's Day / Month / Year selects. Emits `YYYY-MM-DD` once all three are chosen. */
export function DateSelect({ id, describedBy, value, onChange, onBlur, invalid, years, field }: DateSelectProps) {
  const { t, i18n } = useTranslation('team')
  const [y = '', m = '', d = ''] = value.split('-')
  const set = (part: 'y' | 'm' | 'd', v: string) => {
    const next = { y, m, d, [part]: v }
    onChange(`${next.y}-${pad(next.m)}-${pad(next.d)}`)
  }
  const monthName = new Intl.DateTimeFormat(i18n.language, { month: 'long' })
  const daysIn = y && m ? new Date(Number(y), Number(m), 0).getDate() : 31

  return (
    <div className="grid grid-cols-[1fr_1.5fr_1.2fr] gap-2" data-field={field}>
      <Select id={id} aria-describedby={describedBy} aria-label={t('join.personal.day')} invalid={invalid} value={d ? String(Number(d)) : ''} onChange={(e) => set('d', e.target.value)} onBlur={onBlur}>
        <option value="">{t('join.personal.day')}</option>
        {Array.from({ length: daysIn }, (_, i) => (
          <option key={i + 1} value={String(i + 1)}>
            {i + 1}
          </option>
        ))}
      </Select>
      <Select aria-label={t('join.personal.month')} invalid={invalid} value={m ? String(Number(m)) : ''} onChange={(e) => set('m', e.target.value)} onBlur={onBlur}>
        <option value="">{t('join.personal.month')}</option>
        {Array.from({ length: 12 }, (_, i) => (
          <option key={i + 1} value={String(i + 1)}>
            {monthName.format(new Date(2000, i, 1))}
          </option>
        ))}
      </Select>
      <Select aria-label={t('join.personal.year')} invalid={invalid} value={y} onChange={(e) => set('y', e.target.value)} onBlur={onBlur}>
        <option value="">{t('join.personal.year')}</option>
        {years.map((yr) => (
          <option key={yr} value={String(yr)}>
            {yr}
          </option>
        ))}
      </Select>
    </div>
  )
}

/** Years from `newest` back to `oldest`, newest first. */
export function yearRange(newest: number, oldest: number): number[] {
  return Array.from({ length: newest - oldest + 1 }, (_, i) => newest - i)
}
