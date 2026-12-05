export const LANGUAGES = [
  { code: 'en', english: 'English', native: 'English', greeting: 'Welcome' },
  { code: 'hi', english: 'Hindi', native: 'हिंदी', greeting: 'स्वागत है' },
  { code: 'mr', english: 'Marathi', native: 'मराठी', greeting: 'स्वागत आहे' },
  { code: 'te', english: 'Telugu', native: 'తెలుగు', greeting: 'స్వాగతం' },
  { code: 'ta', english: 'Tamil', native: 'தமிழ்', greeting: 'வணக்கம்' },
] as const

export type LanguageCode = (typeof LANGUAGES)[number]['code']

export function isLanguageCode(value: unknown): value is LanguageCode {
  return LANGUAGES.some((l) => l.code === value)
}

export const NAMESPACES = ['common', 'auth', 'home', 'team', 'shop', 'account', 'notifications', 'commission', 'invoice'] as const
export type Namespace = (typeof NAMESPACES)[number]
