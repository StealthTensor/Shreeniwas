import { isLanguageCode, type LanguageCode } from '@/i18n/languages'

/**
 * Desktop showcase ⇄ framed app messages. Both sides are the same origin; every receiver
 * still checks origin, source window and shape before acting.
 */
const CHANNEL = 'sw-showcase'

export type ShowcaseCommand = { type: 'language'; language: LanguageCode } | { type: 'reset' }
export interface AppState {
  type: 'state'
  language: LanguageCode
  path: string
}

type Envelope<T> = T & { channel: typeof CHANNEL }

export function post(target: Window, message: ShowcaseCommand | AppState): void {
  target.postMessage({ ...message, channel: CHANNEL } satisfies Envelope<ShowcaseCommand | AppState>, window.location.origin)
}

function envelope(event: MessageEvent, from: Window | null): Record<string, unknown> | null {
  if (event.origin !== window.location.origin || from === null || event.source !== from) return null
  const data: unknown = event.data
  if (typeof data !== 'object' || data === null || (data as { channel?: unknown }).channel !== CHANNEL) return null
  return data as Record<string, unknown>
}

export function readCommand(event: MessageEvent): ShowcaseCommand | null {
  const data = envelope(event, window.parent === window ? null : window.parent)
  if (!data) return null
  if (data.type === 'reset') return { type: 'reset' }
  if (data.type === 'language' && isLanguageCode(data.language)) return { type: 'language', language: data.language }
  return null
}

export function readAppState(event: MessageEvent, frame: Window | null): AppState | null {
  const data = envelope(event, frame)
  if (!data || data.type !== 'state' || !isLanguageCode(data.language) || typeof data.path !== 'string' || !data.path.startsWith('/')) return null
  return { type: 'state', language: data.language, path: data.path }
}

/** The app is running inside the desktop showcase's phone. */
export function isFramed(): boolean {
  try {
    return window.self !== window.top
  } catch {
    return true
  }
}
