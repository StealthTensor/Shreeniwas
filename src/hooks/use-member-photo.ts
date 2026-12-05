import { useMember } from '@/services/queries'
import { useProfilePhoto } from '@/state/profile-photo'

/** The member's photo: one picked on this phone wins, else the photo on their portal account. */
export function useMemberPhoto(): string | null {
  const uploaded = useProfilePhoto((s) => s.photo)
  const { data: member } = useMember()
  return uploaded ?? member?.photoUrl ?? null
}
