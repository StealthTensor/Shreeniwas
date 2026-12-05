import { Camera, CircleCheck, FileText, FileUp, type LucideIcon } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IconTile } from '@/components/ui/icon-tile'
import { Progress } from '@/components/ui/progress'
import { Sheet } from '@/components/ui/sheet'
import { useLocaleFormat } from '@/hooks/use-locale'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'
import type { KycDocument } from '@/types/domain'
import { DOC_ICON, KYC_TONE } from '../meta'

type Mode = 'details' | 'choose' | 'uploading' | 'done'

/** Sample stand-ins — the demo never reads a real file. */
const SAMPLE_FILE: Record<KycDocument['kind'], { name: string; sizeMb: number }> = {
  pan: { name: 'pan-sample.jpg', sizeMb: 1.2 },
  aadhaar: { name: 'aadhaar-sample.jpg', sizeMb: 1.6 },
  bank_proof: { name: 'passbook-sample.pdf', sizeMb: 0.8 },
  photo: { name: 'photo-sample.jpg', sizeMb: 0.9 },
}

/** Uneven steps read as a real network transfer; deterministic for screenshots. */
const UPLOAD_STEPS = [11, 17, 8, 21, 14, 19, 10] as const
const STEP_MS = 220

function Option({ icon: Icon, title, body, onClick }: { icon: LucideIcon; title: string; body: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        tick()
        onClick()
      }}
      className="flex w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 text-left transition-[background-color,border-color,transform] duration-150 ease-out-quint hover:border-zinc-300 active:scale-[0.99] active:duration-0 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
    >
      <IconTile icon={<Icon />} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold tracking-tight">{title}</span>
        <span className="indic-relax mt-0.5 block text-[13px] text-zinc-500 dark:text-zinc-400">{body}</span>
      </span>
    </button>
  )
}

interface BodyProps {
  doc: KycDocument
  onClose: () => void
  onSubmitted: (kind: KycDocument['kind']) => void
}

function DocSheetBody({ doc, onClose, onSubmitted }: BodyProps) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const [mode, setMode] = useState<Mode>(doc.status === 'verified' || doc.status === 'pending' ? 'details' : 'choose')
  const [progress, setProgress] = useState(0)
  const [step, setStep] = useState(0)
  const sample = SAMPLE_FILE[doc.kind]
  const Icon = DOC_ICON[doc.kind]

  useEffect(() => {
    if (mode !== 'uploading') return
    if (progress >= 100) {
      const id = window.setTimeout(() => {
        setMode('done')
        onSubmitted(doc.kind)
      }, STEP_MS)
      return () => window.clearTimeout(id)
    }
    const id = window.setTimeout(() => {
      setProgress((p) => Math.min(100, p + (UPLOAD_STEPS[step % UPLOAD_STEPS.length] ?? 10)))
      setStep((s) => s + 1)
    }, STEP_MS)
    return () => window.clearTimeout(id)
  }, [mode, progress, step, doc.kind, onSubmitted])

  const start = () => {
    setProgress(0)
    setStep(0)
    setMode('uploading')
  }

  if (mode === 'details') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl bg-zinc-100/70 p-4 dark:bg-zinc-900/60">
          <IconTile icon={<Icon />} size="lg" className="bg-white dark:bg-zinc-950" />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[15px] font-medium tracking-wide">{doc.maskedNumber ?? t('kyc.noNumber')}</p>
            {doc.updatedAt && <p className="mt-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">{t('kyc.updated', { date: f.date(doc.updatedAt, { day: 'numeric', month: 'short', year: 'numeric' }) })}</p>}
          </div>
          <Badge tone={KYC_TONE[doc.status]} dot>
            {t(`common:kycStatus.${doc.status}`)}
          </Badge>
        </div>
        <p className="indic-relax px-1 text-[13px] text-zinc-500 dark:text-zinc-400">{t(doc.status === 'verified' ? 'kyc.sheet.verifiedNote' : 'kyc.sheet.pendingNote')}</p>
        <div className="flex gap-2.5 pt-1">
          <Button variant="secondary" size="lg" className="flex-1" onClick={() => setMode('choose')}>
            {t('kyc.sheet.replace')}
          </Button>
          <Button variant="primary" size="lg" className="flex-1" onClick={onClose}>
            {t('common:actions.done')}
          </Button>
        </div>
      </div>
    )
  }

  if (mode === 'choose') {
    return (
      <div className="space-y-2.5">
        <Option icon={Camera} title={t('kyc.sheet.camera')} body={t('kyc.sheet.cameraBody')} onClick={start} />
        <Option icon={FileUp} title={t('kyc.sheet.file')} body={t('kyc.sheet.fileBody')} onClick={start} />
        <ul className="indic-relax space-y-1.5 px-1 pt-2 text-[13px] text-zinc-500 dark:text-zinc-400">
          {(['corners', 'glare', 'size'] as const).map((k) => (
            <li key={k} className="flex gap-2">
              <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-zinc-400" />
              {t(`kyc.sheet.tips.${k}`)}
            </li>
          ))}
        </ul>
        <p className="indic-relax flex items-start gap-2 rounded-2xl border border-dashed border-zinc-300 px-3.5 py-3 text-[13px] text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
          <span>{t('kyc.sheet.demoNote')}</span>
        </p>
      </div>
    )
  }

  if (mode === 'uploading') {
    return (
      <div className="space-y-5" aria-live="polite">
        <div className="flex items-center gap-3 rounded-2xl border border-zinc-200/80 p-3.5 dark:border-zinc-800/80">
          <IconTile icon={<FileText />} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-[13px] font-medium">{sample.name}</p>
            <p className="mt-0.5 text-xs text-zinc-500 tabular-nums dark:text-zinc-400">{t('kyc.sheet.size', { size: sample.sizeMb.toFixed(1) })}</p>
          </div>
          <span className="text-sm font-medium tabular-nums">{progress}%</span>
        </div>
        <Progress value={progress} label={t('kyc.sheet.uploading')} />
        <p className="indic-relax text-center text-[13px] text-zinc-500 dark:text-zinc-400">{t('kyc.sheet.uploading')}</p>
        <Button variant="secondary" size="lg" block onClick={() => setMode('choose')}>
          {t('common:actions.cancel')}
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center pt-2 text-center" role="status">
      <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={springSnappy} className="inline-flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
        <CircleCheck className="size-8" strokeWidth={1.75} />
      </motion.span>
      <p className="mt-4 text-lg font-semibold tracking-tight">{t('kyc.sheet.doneTitle')}</p>
      <p className="indic-relax mt-1 max-w-[280px] text-sm text-zinc-500 dark:text-zinc-400">{t('kyc.sheet.doneBody')}</p>
      <Button variant="primary" size="lg" block className="mt-6" onClick={onClose}>
        {t('common:actions.done')}
      </Button>
    </div>
  )
}

interface KycDocSheetProps {
  doc: KycDocument | null
  open: boolean
  session: number
  onOpenChange: (open: boolean) => void
  onSubmitted: (kind: KycDocument['kind']) => void
}

/** Simulated upload: choose → progress → submitted. `session` remounts the body on every open. */
export function KycDocSheet({ doc, open, session, onOpenChange, onSubmitted }: KycDocSheetProps) {
  const { t } = useTranslation('account')
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={doc ? t(`kyc.docs.${doc.kind}.title`) : t('kyc.title')} description={doc ? t(`kyc.docs.${doc.kind}.hint`) : undefined}>
      {doc && <DocSheetBody key={`${doc.kind}-${session}`} doc={doc} onClose={() => onOpenChange(false)} onSubmitted={onSubmitted} />}
    </Sheet>
  )
}
