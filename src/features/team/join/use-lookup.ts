import { useQuery } from '@tanstack/react-query'
import { api } from '@/services/api'
import { useDebounced } from '../lib/use-debounced'
import { ID_PATTERN } from './form'

export interface Lookup {
  /** Well-formed ID typed and settled (debounce caught up). */
  valid: boolean
  loading: boolean
  found: { memberId: string; name: string } | null
  notFound: boolean
}

/** Confirms a sponsor/placement ID against the directory as the member types. */
export function useLookup(raw: string): Lookup {
  const typed = raw.trim().toUpperCase()
  const id = useDebounced(typed, 300)
  const settled = id === typed
  const valid = ID_PATTERN.test(id)
  const q = useQuery({
    queryKey: ['team', 'lookup', id],
    queryFn: () => api.lookupMember(id),
    enabled: valid,
    staleTime: 5 * 60_000,
  })
  return {
    valid: valid && settled,
    loading: ID_PATTERN.test(typed) && (!settled || q.isPending),
    found: settled && q.data ? q.data : null,
    notFound: settled && valid && q.isSuccess && q.data === null,
  }
}
