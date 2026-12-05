import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface PhotoState {
  photo: string | null
  setPhoto: (photo: string | null) => void
}

/** Member's profile photo, kept on this device (the portal's "photo upload" in Member Info). */
export const useProfilePhoto = create<PhotoState>()(
  persist((set) => ({ photo: null, setPhoto: (photo) => set({ photo }) }), { name: 'sw-photo', version: 1 }),
)

const SIZE = 256

/** Square-crops and shrinks an image file to a small JPEG data URL. Throws if the file is not a readable image. */
export async function toAvatarDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('not_image')
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('no_canvas')
  ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, SIZE, SIZE)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.85)
}
