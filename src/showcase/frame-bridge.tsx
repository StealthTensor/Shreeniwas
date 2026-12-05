import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router'
import { toast } from 'sonner'
import { api } from '@/services/api'
import { queryClient } from '@/services/queries'
import { usePrefs } from '@/state/prefs'
import { isFramed, post, readCommand } from './protocol'

const FRAMED = isFramed()

/**
 * Inside the desktop showcase: obeys the side panel (language, reset data) and reports the
 * current screen and language back, so the browser address bar follows the phone.
 */
export function FrameBridge() {
  const { t } = useTranslation('common')
  const { pathname, search } = useLocation()
  const language = usePrefs((s) => s.language)

  useEffect(() => {
    if (!FRAMED) return
    const onMessage = (event: MessageEvent) => {
      const command = readCommand(event)
      if (!command) return
      if (command.type === 'language') {
        usePrefs.getState().setLanguage(command.language)
        return
      }
      void api
        .resetDemo()
        .then(() => queryClient.invalidateQueries())
        .then(() => toast.success(t('presenter.resetDone')))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [t])

  useEffect(() => {
    if (FRAMED) post(window.parent, { type: 'state', language, path: `${pathname}${search}` })
  }, [language, pathname, search])

  return null
}
