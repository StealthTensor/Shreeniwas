import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { IconTile } from '@/components/ui/icon-tile'
import { ListRow } from '@/components/ui/list-row'
import { queryClient } from '@/services/queries'
import { useSession } from '@/state/session'
import { ConfirmSheet } from './confirm-sheet'
import { SettingsSection } from './settings-groups'

/** Sign out, behind a confirmation sheet. (Data reset lives in the desktop presenter panel only.) */
export function SessionGroup({ index }: { index: number }) {
  const { t } = useTranslation('account')
  const navigate = useNavigate()
  const signOut = useSession((s) => s.signOut)
  const [open, setOpen] = useState(false)

  const leave = () => {
    setOpen(false)
    signOut()
    navigate('/login', { replace: true })
    queryClient.clear()
  }

  return (
    <>
      <SettingsSection title={t('groups.session')} index={index}>
        <ListRow onClick={() => setOpen(true)} leading={<IconTile size="sm" icon={<LogOut />} />} title={t('rows.signOut')} subtitle={t('rowSub.signOut')} />
      </SettingsSection>

      <ConfirmSheet
        open={open}
        onOpenChange={setOpen}
        title={t('signOut.title')}
        body={t('signOut.body')}
        confirmLabel={t('signOut.confirm')}
        onConfirm={leave}
      />
    </>
  )
}
