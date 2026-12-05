import { Camera } from 'lucide-react'
import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Avatar } from '@/components/ui/avatar'
import { buzz, tick } from '@/lib/haptics'
import { useMemberPhoto } from '@/hooks/use-member-photo'
import { toAvatarDataUrl, useProfilePhoto } from '@/state/profile-photo'
import type { MemberStatus } from '@/types/domain'

interface PhotoPickerProps {
  name: string
  hue: number
  status: MemberStatus
}

/** Large avatar with a camera button. A photo picked here replaces the account photo everywhere; Remove goes back to it. */
export function PhotoPicker({ name, hue, status }: PhotoPickerProps) {
  const { t } = useTranslation('common')
  const input = useRef<HTMLInputElement>(null)
  const uploaded = useProfilePhoto((s) => s.photo)
  const setPhoto = useProfilePhoto((s) => s.setPhoto)
  const photo = useMemberPhoto()

  const onFile = async (file: File | undefined) => {
    if (!file) return
    try {
      setPhoto(await toAvatarDataUrl(file))
      tick()
      toast.success(t('photo.saved'))
    } catch {
      buzz()
      toast.error(t('photo.tooBig'))
    } finally {
      if (input.current) input.current.value = ''
    }
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={() => input.current?.click()}
        aria-label={photo ? t('photo.change') : t('photo.add')}
        className="relative rounded-full"
      >
        <Avatar name={name} hue={hue} size="xl" status={status} src={photo} />
        <span className="absolute -right-1 -bottom-1 inline-flex size-8 items-center justify-center rounded-full bg-forest-700 text-white ring-2 ring-white">
          <Camera className="size-4" strokeWidth={2} />
        </span>
      </button>
      {uploaded && (
        <button type="button" onClick={() => setPhoto(null)} className="text-xs font-medium text-zinc-500 hover:text-zinc-800">
          {t('photo.remove')}
        </button>
      )}
      <input ref={input} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => void onFile(e.target.files?.[0])} />
    </div>
  )
}
