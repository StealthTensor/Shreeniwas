import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LogoMark } from '@/components/brand/logo'
import { Page } from '@/components/layout/page'
import { enter } from '@/lib/motion'
import { useMember } from '@/services/queries'
import { KycStrip } from './components/kyc-strip'
import { LoadError } from '@/components/ui/load-error'
import { MemberCard, MemberCardSkeleton } from './components/member-card'
import { MemberPassSheet } from './components/member-pass-sheet'
import { SessionGroup } from './components/session-group'
import { HelpGroup, MembershipGroup, PreferencesGroup } from './components/settings-groups'
import { APP_VERSION } from './meta'

function Footer() {
  const { t } = useTranslation('account')
  return (
    <footer className="flex flex-col items-center gap-2 pt-2 pb-4 text-center">
      <LogoMark className="size-8 opacity-90" />
      <p className="text-xs font-medium text-zinc-500 tabular-nums dark:text-zinc-400">
        {t('common:appName')} · {t('footer.version', { version: APP_VERSION })}
      </p>
      <p className="text-[11px] text-zinc-400 dark:text-zinc-500">{t('footer.demo')}</p>
    </footer>
  )
}

export function AccountPage() {
  const { t } = useTranslation('account')
  const { data: member, isPending, isError, refetch } = useMember()
  const [passOpen, setPassOpen] = useState(false)

  return (
    <Page tabs>
      <header className="px-5 pt-[max(env(safe-area-inset-top),20px)] pb-4">
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{t('title')}</h1>
      </header>

      <div className="space-y-6 px-4">
        <motion.div {...enter(0)} className="space-y-3">
          {isPending && <MemberCardSkeleton />}
          {isError && <LoadError onRetry={() => refetch()} />}
          {member && (
            <>
              <MemberCard member={member} onOpen={() => setPassOpen(true)} />
              <KycStrip member={member} />
            </>
          )}
        </motion.div>

        <MembershipGroup member={member} index={1} />
        <PreferencesGroup index={2} />
        <HelpGroup index={3} />
        <SessionGroup index={4} />
        <Footer />
      </div>

      {member && <MemberPassSheet member={member} open={passOpen} onOpenChange={setPassOpen} />}
    </Page>
  )
}
