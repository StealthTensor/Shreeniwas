import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ButtonLink } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'

export function RouteError() {
  const { t } = useTranslation('common')
  const error = useRouteError()
  const notFound = isRouteErrorResponse(error) && error.status === 404
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <EmptyState
        icon={<CircleAlert />}
        title={notFound ? t('errors.notFoundTitle') : t('errors.genericTitle')}
        body={notFound ? t('errors.notFoundBody') : t('errors.genericBody')}
        action={
          <ButtonLink to="/" replace variant="secondary">
            {t('actions.goHome')}
          </ButtonLink>
        }
      />
    </div>
  )
}

export function NotFound() {
  const { t } = useTranslation('common')
  return (
    <div className="flex min-h-dvh items-center justify-center">
      <EmptyState
        icon={<CircleAlert />}
        title={t('errors.notFoundTitle')}
        body={t('errors.notFoundBody')}
        action={
          <ButtonLink to="/" replace variant="secondary">
            {t('actions.goHome')}
          </ButtonLink>
        }
      />
    </div>
  )
}
