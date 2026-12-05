import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface SessionState {
  memberId: string | null
  /** True right after sign-in until the post-login offer popup is dismissed (like the portal). */
  offerPending: boolean
  signIn: (memberId: string) => void
  signOut: () => void
  dismissOffer: () => void
}

/** Demo session only — no tokens, no credentials stored. */
export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      memberId: null,
      offerPending: false,
      signIn: (memberId) => set({ memberId, offerPending: true }),
      signOut: () => set({ memberId: null, offerPending: false }),
      dismissOffer: () => set({ offerPending: false }),
    }),
    { name: 'sw-session', version: 1 },
  ),
)
