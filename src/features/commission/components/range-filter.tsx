import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Segmented } from '@/components/ui/segmented'
import { RANGES, type RangeKey } from '../lib/range'

interface RangeFilterProps {
  value: RangeKey
  onChange: (next: RangeKey) => void
  /** Count or summary shown at the right, e.g. "12 payouts". */
  trailing?: ReactNode
}

export function RangeFilter({ value, onChange, trailing }: RangeFilterProps) {
  const { t } = useTranslation('commission')
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <Segmented label={t('range.label')} value={value} onChange={onChange} options={RANGES.map((r) => ({ value: r, label: t(`range.${r}`) }))} />
      {trailing && <span className="shrink-0 text-[13px] text-zinc-500 tabular-nums">{trailing}</span>}
    </div>
  )
}
