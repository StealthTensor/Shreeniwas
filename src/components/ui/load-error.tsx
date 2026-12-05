import { CloudOff } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'

/** Error card with retry — every screen uses the same words and the same way back. */
export function LoadError({ onRetry, className }: { onRetry: () => void; className?: string }) {
  const { t } = useTranslation('common')
  return (
    <Card className={className} role="alert">
      <EmptyState
        icon={<CloudOff />}
        title={t('errors.loadFailed')}
        body={t('errors.genericBody')}
        action={
          <Button variant="secondary" size="sm" onClick={onRetry}>
            {t('actions.retry')}
          </Button>
        }
      />
    </Card>
  )
}
