import { ApiError } from '@/services/api'

/** Codes the API/zod schemas emit that have copy in `common:validation`. */
const KNOWN_CODES = new Set([
  'invalid',
  'below_min',
  'above_max',
  'above_balance',
  'name_short',
  'name_invalid',
  'phone_invalid',
  'id_invalid',
  'insufficient_balance',
  'required',
  'date_invalid',
  'under_age',
  'email_invalid',
  'address_short',
  'landmark_short',
  'pincode_invalid',
  'too_short',
  'too_long',
  'too_long_text',
  'mismatch',
  'privacy_required',
  'relation_required',
])

/** Map a schema/API error code to an i18n key. Unknown codes (e.g. zod defaults) read as "check this value". */
export function validationKey(code: string | undefined): string {
  return code && KNOWN_CODES.has(code) ? `common:validation.${code}` : 'common:validation.invalid'
}

/** Mutation failures → i18n key. Network/unknown errors get the generic message. */
export function apiErrorKey(err: unknown): string {
  if (err instanceof ApiError && KNOWN_CODES.has(err.code)) return `common:validation.${err.code}`
  return 'common:errors.genericBody'
}
