import { Hash } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Card } from '@/components/ui/card'
import { Choice } from '@/components/ui/choice'
import { Eyebrow } from '@/components/ui/section'
import { LANGUAGES, type LanguageCode } from '@/i18n/languages'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatINR } from '@/lib/format'
import { enter, springSnappy } from '@/lib/motion'
import { usePrefs } from '@/state/prefs'

/** Script sample so members recognise their language by sight, before reading. */
const GLYPH: Record<LanguageCode, string> = { en: 'Aa', hi: 'अ', mr: 'म', te: 'తె', ta: 'த' }

/** Fixed sample figures for the preview line — the point is the words, not the data. */
const PREVIEW_AMOUNT = 12480
const PREVIEW_DATE = '2026-12-04T10:00:00.000Z'

function Preview({ code }: { code: LanguageCode }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const lang = LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0]
  return (
    <Card pad="lg" className="relative overflow-hidden">
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('language.preview')}</p>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={code}
          lang={code}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -14 }}
          transition={springSnappy}
        >
          <p className="mt-2 text-[30px] leading-tight font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{lang.greeting}</p>
          <p className="indic-relax mt-2 text-[15px] text-zinc-600 tabular-nums dark:text-zinc-300">
            {t('language.sample', { amount: formatINR(PREVIEW_AMOUNT), date: f.date(PREVIEW_DATE, { weekday: 'long', day: 'numeric', month: 'long' }) })}
          </p>
        </motion.div>
      </AnimatePresence>
    </Card>
  )
}

export function LanguagePage() {
  const { t } = useTranslation('account')
  const language = usePrefs((s) => s.language)
  const setLanguage = usePrefs((s) => s.setLanguage)

  return (
    <Page>
      <PageHeader title={t('language.title')} backTo="/app/account" large subtitle={t('language.subtitle')} />
      <div className="space-y-6 px-4 pt-2">
        <motion.div {...enter(0)}>
          <Preview code={language} />
        </motion.div>

        <motion.section {...enter(1)} className="space-y-2">
          <Eyebrow>{t('language.choose')}</Eyebrow>
          <div role="radiogroup" aria-label={t('language.title')} className="space-y-2">
            {LANGUAGES.map((l) => {
              const selected = language === l.code
              return (
                <Choice
                  key={l.code}
                  selected={selected}
                  onSelect={() => setLanguage(l.code)}
                  title={<span lang={l.code}>{l.native}</span>}
                  subtitle={
                    <>
                      {l.english} · <span lang={l.code}>{l.greeting}</span>
                    </>
                  }
                  leading={
                    <span
                      lang={l.code}
                      aria-hidden
                      className={cn(
                        'flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-semibold transition-colors duration-150',
                        selected ? 'bg-brand text-sprout' : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
                      )}
                    >
                      {GLYPH[l.code]}
                    </span>
                  }
                />
              )
            })}
          </div>
        </motion.section>

        <motion.p {...enter(2)} className="indic-relax flex items-start gap-2 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
          <Hash className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
          {t('language.digits')}
        </motion.p>
      </div>
    </Page>
  )
}
