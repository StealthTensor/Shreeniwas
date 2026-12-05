import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { buzz } from '@/lib/haptics'

const RESET_MS = 1600

/** Clipboard copy with a transient "copied" flag and toast feedback either way. */
export function useCopy() {
  const { t } = useTranslation('account')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), RESET_MS)
    return () => window.clearTimeout(id)
  }, [copied])

  const copy = async (text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast.success(successMessage)
    } catch {
      buzz()
      toast.error(t('copyFailed'))
    }
  }

  return { copied, copy }
}
