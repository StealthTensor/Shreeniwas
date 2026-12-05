import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import i18n from '@/i18n'
import type { LanguageCode } from '@/i18n/languages'

export type ThemePref = 'system' | 'light' | 'dark'

interface PrefsState {
  language: LanguageCode
  theme: ThemePref
  onboarded: boolean
  balanceHidden: boolean
  setLanguage: (language: LanguageCode) => void
  setTheme: (theme: ThemePref) => void
  completeOnboarding: () => void
  toggleBalance: () => void
}

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      language: (i18n.language as LanguageCode) ?? 'en',
      theme: 'light',
      onboarded: false,
      balanceHidden: false,
      setLanguage: (language) => {
        void i18n.changeLanguage(language)
        set({ language })
      },
      setTheme: (theme) => set({ theme }),
      completeOnboarding: () => set({ onboarded: true }),
      toggleBalance: () => set((s) => ({ balanceHidden: !s.balanceHidden })),
    }),
    { name: 'sw-prefs', version: 1 },
  ),
)

/** Light only, matching the member portal. `theme` stays in prefs so old saved state still loads. */
export function resolveDark(_theme: ThemePref): boolean {
  return false
}
