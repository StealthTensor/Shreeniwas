import { useTranslation } from 'react-i18next'
import { Choice } from '@/components/ui/choice'
import { Sheet } from '@/components/ui/sheet'
import { LANGUAGES } from '@/i18n/languages'
import { usePrefs } from '@/state/prefs'

interface LanguageSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Quick language switch from anywhere — applies instantly, closes on pick. */
export function LanguageSheet({ open, onOpenChange }: LanguageSheetProps) {
  const { t } = useTranslation('auth')
  const { language, setLanguage } = usePrefs()
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={t('welcome.title')} description={t('welcome.subtitle')}>
      <div role="radiogroup" aria-label={t('welcome.title')} className="space-y-2">
        {LANGUAGES.map((l) => (
          <Choice
            key={l.code}
            selected={language === l.code}
            onSelect={() => {
              setLanguage(l.code)
              window.setTimeout(() => onOpenChange(false), 220)
            }}
            title={<span lang={l.code}>{l.native}</span>}
            subtitle={l.english}
          />
        ))}
      </div>
    </Sheet>
  )
}
