import { newMemberFields, newMemberSchema } from '@/services/api'
import { stateByCode } from '@/data/india'
import type { NewMemberInput, Side } from '@/types/domain'
import { validationKey } from '../lib/validation'

/** Portal REGISTER: Sponsor Information + Continue, then the rest of the form + Register. */
export const STAGES = ['sponsor', 'details'] as const
export type StageId = (typeof STAGES)[number]

export interface JoinDraft {
  sponsorMemberId: string
  side: Side
  title: string
  gender: string
  firstName: string
  lastName: string
  /** `Y-M-D` from three selects; a missing part stays empty (`1990--`). */
  dob: string
  email: string
  phone: string
  address: string
  landmark: string
  pincode: string
  country: string
  state: string
  city: string
  nomineeName: string
  nomineeDob: string
  nomineeRelation: string
  password: string
  confirmPassword: string
  acceptPrivacy: boolean
}

export type DraftField = keyof JoinDraft

export const ID_PATTERN = /^SI\d{7}$/i

/** Fields per stage, in on-screen order (first invalid one gets focus). */
const STAGE_FIELDS: Record<StageId, readonly DraftField[]> = {
  sponsor: ['sponsorMemberId', 'side'],
  details: [
    'title',
    'gender',
    'firstName',
    'lastName',
    'dob',
    'email',
    'phone',
    'address',
    'landmark',
    'pincode',
    'country',
    'state',
    'city',
    'nomineeName',
    'nomineeDob',
    'nomineeRelation',
    'password',
    'confirmPassword',
    'acceptPrivacy',
  ],
}

/** You sponsor by default; an open spot in the tree or the weaker-leg card can preset the position. */
export function initialDraft(selfId: string, params: URLSearchParams): JoinDraft {
  const position = params.get('position') ?? params.get('side')
  return {
    sponsorMemberId: selfId,
    side: position === 'right' ? 'right' : 'left',
    title: '',
    gender: '',
    firstName: '',
    lastName: '',
    dob: '',
    email: '',
    phone: '',
    address: '',
    landmark: '',
    pincode: '',
    country: 'IN',
    state: '',
    city: '',
    nomineeName: '',
    nomineeDob: '',
    nomineeRelation: '',
    password: '',
    confirmPassword: '',
    acceptPrivacy: false,
  }
}

/** Rules that need two fields; the schema's per-field rules run first. */
function crossFieldCode(field: DraftField, draft: JoinDraft): string | null {
  if (field === 'city' && draft.city && !stateByCode(draft.state)?.cities.includes(draft.city)) return 'required'
  if (field === 'confirmPassword' && draft.confirmPassword && draft.confirmPassword !== draft.password) return 'mismatch'
  if (field === 'nomineeRelation' && draft.nomineeName.trim() && !draft.nomineeRelation) return 'relation_required'
  return null
}

/** Fields the portal marks optional (no asterisk). */
const OPTIONAL: ReadonlySet<DraftField> = new Set(['email', 'nomineeName', 'nomineeDob', 'nomineeRelation'])

/** i18n key for the field's problem, or null. Uses the API's own schema so screen and server agree. */
export function fieldError(field: DraftField, draft: JoinDraft): string | null {
  const value = draft[field]
  if (typeof value === 'string' && value.trim() === '' && !OPTIONAL.has(field)) return validationKey(field === 'dob' ? 'date_invalid' : 'required')
  const result = newMemberFields.shape[field].safeParse(draft[field])
  if (!result.success) return validationKey(result.error.issues[0]?.message)
  const code = crossFieldCode(field, draft)
  return code ? validationKey(code) : null
}

export function stageFields(stage: StageId): readonly DraftField[] {
  return STAGE_FIELDS[stage]
}

export function firstInvalid(stage: StageId, draft: JoinDraft): DraftField | null {
  return STAGE_FIELDS[stage].find((f) => fieldError(f, draft) !== null) ?? null
}

export function toInput(draft: JoinDraft): NewMemberInput | null {
  const parsed = newMemberSchema.safeParse({
    ...draft,
    sponsorMemberId: draft.sponsorMemberId.trim().toUpperCase(),
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    email: draft.email.trim(),
    nomineeName: draft.nomineeName.trim(),
  })
  return parsed.success ? parsed.data : null
}
