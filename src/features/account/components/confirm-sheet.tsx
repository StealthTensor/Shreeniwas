import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'

interface ConfirmSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => void
  loading?: boolean
  children?: ReactNode
}

/** Two-button confirmation for consequential actions (reset, sign out). */
export function ConfirmSheet({ open, onOpenChange, title, body, confirmLabel, onConfirm, loading, children }: ConfirmSheetProps) {
  const { t } = useTranslation('common')
  return (
    <Sheet
      open={open}
      onOpenChange={(next) => !loading && onOpenChange(next)}
      title={title}
      description={body}
      footer={
        <div className="flex gap-2.5">
          <Button variant="secondary" size="lg" className="flex-1" onClick={() => onOpenChange(false)} disabled={loading}>
            {t('actions.cancel')}
          </Button>
          <Button variant="primary" size="lg" className="flex-1" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      }
    >
      {children ?? null}
    </Sheet>
  )
}
