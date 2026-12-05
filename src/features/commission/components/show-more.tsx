import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { PAGE_SIZE } from '../lib/range'

export function ShowMore({ remaining, onMore }: { remaining: number; onMore: () => void }) {
  const { t } = useTranslation('commission')
  if (remaining <= 0) return null
  return (
    <Button variant="secondary" size="md" block onClick={onMore} trailing={<ChevronDown className="size-4" strokeWidth={2} />}>
      {t('showMore', { count: Math.min(remaining, PAGE_SIZE) })}
    </Button>
  )
}
