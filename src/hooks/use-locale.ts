import { useTranslation } from 'react-i18next'
import { formatDate, formatRelative, formatTime } from '@/lib/format'

/** Locale-bound date helpers so components don't thread `i18n.language` around. */
export function useLocaleFormat() {
  const { i18n } = useTranslation()
  const lng = i18n.language
  return {
    lng,
    date: (iso: string, opts?: Intl.DateTimeFormatOptions) => formatDate(iso, lng, opts),
    time: (iso: string) => formatTime(iso, lng),
    relative: (iso: string) => formatRelative(iso, lng),
  }
}
