import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { buzz, tick } from '@/lib/haptics'

/**
 * Demo joining link. `.example` is a reserved TLD, so this can never resolve to a
 * live page or imply a real account — it only shows what members would share.
 */
export function referralUrl(memberId: string): string {
  return `https://shreeniwas.example/j/${encodeURIComponent(memberId)}`
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard?.writeText) return false
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

interface ShareData {
  title: string
  text: string
  url?: string
}

/** Copy + native share with toasts. Share falls back to copying when the Web Share API is missing. */
export function useShareActions() {
  const { t } = useTranslation('team')

  const copy = async (text: string, success: string = t('common:actions.copied')): Promise<void> => {
    if (await writeClipboard(text)) {
      tick()
      toast.success(success)
      return
    }
    buzz()
    toast.error(t('share.copyFailed'))
  }

  const share = async (data: ShareData, fallback: string): Promise<void> => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(data)
        return
      } catch (err) {
        // The member closed the share sheet — that is a choice, not an error.
        if (err instanceof DOMException && err.name === 'AbortError') return
      }
    }
    await copy(fallback, t('share.copiedInstead'))
  }

  return { copy, share }
}
