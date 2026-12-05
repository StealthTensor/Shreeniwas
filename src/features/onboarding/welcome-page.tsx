import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { BrandLogo } from '@/components/brand/logo'
import { BottomBar } from '@/components/layout/page'
import { Button } from '@/components/ui/button'
import { Choice } from '@/components/ui/choice'
import { LANGUAGES, type LanguageCode } from '@/i18n/languages'
import { cn } from '@/lib/cn'
import { enter, springSnappy } from '@/lib/motion'
import { usePrefs } from '@/state/prefs'

/** Script sample so members recognise their language by sight, before reading. */
const GLYPH: Record<LanguageCode, string> = { en: 'Aa', hi: 'अ', mr: 'म', te: 'తె', ta: 'த' }

function CyclingGreeting() {
  const reduced = useReducedMotion()
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduced) return
    const id = window.setInterval(() => setI((n) => (n + 1) % LANGUAGES.length), 1900)
    return () => window.clearInterval(id)
  }, [reduced])
  const lang = LANGUAGES[i] ?? LANGUAGES[0]
  return (
    <div className="relative h-[46px] overflow-hidden" aria-hidden>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.p
          key={lang.code}
          lang={lang.code}
          initial={{ y: 28, opacity: 0, filter: 'blur(4px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: -28, opacity: 0, filter: 'blur(4px)' }}
          transition={springSnappy}
          className="text-[38px] leading-[46px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          {lang.greeting}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

export function WelcomePage() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const { language, setLanguage, completeOnboarding } = usePrefs()

  return (
    <main className="min-h-dvh pb-36">
      <div className="flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),20px)]">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="w-[150px]" />
        </div>
      </div>

      <motion.section {...enter(0)} className="px-5 pt-14 pb-8">
        <CyclingGreeting />
        <h1 className="indic-relax mt-3 text-[17px] font-medium text-zinc-500 dark:text-zinc-400">{t('welcome.title')}</h1>
      </motion.section>

      <motion.div {...enter(1)} role="radiogroup" aria-label={t('welcome.title')} className="space-y-2.5 px-5">
        {LANGUAGES.map((l) => (
          <Choice
            key={l.code}
            selected={language === l.code}
            onSelect={() => setLanguage(l.code)}
            title={<span lang={l.code}>{l.native}</span>}
            subtitle={l.code === 'en' ? l.greeting : l.english}
            leading={
              <span
                lang={l.code}
                className={cn(
                  'flex size-11 shrink-0 items-center justify-center rounded-xl text-lg font-semibold transition-colors duration-150',
                  language === l.code
                    ? 'bg-brand text-sprout'
                    : 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
                )}
              >
                {GLYPH[l.code]}
              </span>
            }
          />
        ))}
      </motion.div>

      <p className="indic-relax mt-5 px-6 text-center text-[13px] text-zinc-500 dark:text-zinc-400">{t('welcome.subtitle')}</p>

      <BottomBar>
        <Button
          variant="brand"
          size="lg"
          block
          onClick={() => {
            completeOnboarding()
            navigate('/login')
          }}
        >
          {t('welcome.continue')}
        </Button>
        <p className="mt-2.5 text-center text-[11px] text-zinc-400 dark:text-zinc-500">{t('welcome.footnote')}</p>
      </BottomBar>
    </main>
  )
}
