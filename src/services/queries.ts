import { QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CartLine, Order } from '@/types/domain'
import { api, type DownlineFilter } from './api'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 },
    mutations: { retry: 0 },
  },
})

export const keys = {
  member: ['member'] as const,
  dashboard: ['dashboard'] as const,
  teamSummary: ['team', 'summary'] as const,
  teamTree: ['team', 'tree'] as const,
  downline: (f: DownlineFilter) => ['team', 'downline', f] as const,
  downlineMember: (id: string) => ['team', 'member', id] as const,
  products: ['shop', 'products'] as const,
  product: (id: string) => ['shop', 'product', id] as const,
  orders: ['shop', 'orders'] as const,
  order: (id: string) => ['shop', 'order', id] as const,
  notifications: ['notifications'] as const,
  tickets: ['support', 'tickets'] as const,
  ticket: (id: string) => ['support', 'ticket', id] as const,
  feed: ['feed'] as const,
}

// ───────────── reads ─────────────
export const useMember = () => useQuery({ queryKey: keys.member, queryFn: api.getMember })
export const useDashboard = () => useQuery({ queryKey: keys.dashboard, queryFn: api.getDashboard })
export const useTeamSummary = () => useQuery({ queryKey: keys.teamSummary, queryFn: api.getTeamSummary })
export const useTeamTree = () => useQuery({ queryKey: keys.teamTree, queryFn: api.getTeamTree })
export const useDownline = (f: DownlineFilter = {}) =>
  useQuery({ queryKey: keys.downline(f), queryFn: () => api.getDownline(f), placeholderData: (prev) => prev })
export const useDownlineMember = (id: string) =>
  useQuery({ queryKey: keys.downlineMember(id), queryFn: () => api.getDownlineMember(id), enabled: id.length > 0 })
export const useProducts = () => useQuery({ queryKey: keys.products, queryFn: api.getProducts })
export const useProduct = (id: string) => useQuery({ queryKey: keys.product(id), queryFn: () => api.getProduct(id) })
export const useOrders = () => useQuery({ queryKey: keys.orders, queryFn: api.getOrders })
export const useOrder = (id: string) => useQuery({ queryKey: keys.order(id), queryFn: () => api.getOrder(id) })
export const useNotifications = () => useQuery({ queryKey: keys.notifications, queryFn: api.getNotifications })
export const useTickets = () => useQuery({ queryKey: keys.tickets, queryFn: api.getTickets })
export const useTicket = (id: string) => useQuery({ queryKey: keys.ticket(id), queryFn: () => api.getTicket(id) })
export const useFeed = () => useQuery({ queryKey: keys.feed, queryFn: api.getFeed })

// ───────────── writes ─────────────
function useInvalidate() {
  const qc = useQueryClient()
  return (...prefixes: readonly (readonly string[])[]) =>
    Promise.all(prefixes.map((queryKey) => qc.invalidateQueries({ queryKey: [...queryKey] })))
}

export function usePlaceOrder() {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (input: { lines: CartLine[]; paymentMethod: Order['paymentMethod'] }) => api.placeOrder(input),
    onSuccess: () => invalidate(keys.dashboard, keys.orders),
  })
}

export function useCreateTicket() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: api.createTicket, onSuccess: () => invalidate(keys.tickets) })
}

export function useReplyTicket(id: string) {
  const invalidate = useInvalidate()
  return useMutation({
    mutationFn: (body: string) => api.replyTicket(id, body),
    onSuccess: () => invalidate(keys.tickets, keys.ticket(id)),
  })
}

export function useRegisterMember() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: api.registerMember, onSuccess: () => invalidate(['team'], keys.notifications) })
}

export function useMarkNotificationsRead() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: api.markNotificationsRead, onSuccess: () => invalidate(keys.notifications) })
}

export function useUpdateNominee() {
  const invalidate = useInvalidate()
  return useMutation({ mutationFn: api.updateNominee, onSuccess: () => invalidate(keys.member) })
}

// ───────────── My Commission (portal reports) ─────────────
export const commissionKeys = {
  ledger: ['commission', 'ledger'] as const,
  payout: (id: string) => ['commission', 'payout', id] as const,
  tds: ['commission', 'tds'] as const,
  matching: ['commission', 'matching'] as const,
  carryForward: ['commission', 'carry-forward'] as const,
  schemes: ['commission', 'schemes'] as const,
  funds: ['commission', 'funds'] as const,
}
export const useCommissionLedger = () => useQuery({ queryKey: commissionKeys.ledger, queryFn: api.getCommissionLedger })
export const usePayout = (id: string) =>
  useQuery({ queryKey: commissionKeys.payout(id), queryFn: () => api.getPayout(id), enabled: id.length > 0 })
export const useTdsDetails = () => useQuery({ queryKey: commissionKeys.tds, queryFn: api.getTdsDetails })
export const useMatchingIncome = () => useQuery({ queryKey: commissionKeys.matching, queryFn: api.getMatchingIncome })
export const useCarryForward = () => useQuery({ queryKey: commissionKeys.carryForward, queryFn: api.getCarryForward })
export const useSchemes = () => useQuery({ queryKey: commissionKeys.schemes, queryFn: api.getSchemes })
export const useFundQualification = () => useQuery({ queryKey: commissionKeys.funds, queryFn: api.getFundQualification })

// ───────────── My Account › Invoices + Change Password ─────────────
export const invoiceKeys = {
  list: ['shop', 'invoices'] as const,
  detail: (orderId: string) => ['shop', 'invoice', orderId] as const,
}
export const useInvoices = () => useQuery({ queryKey: invoiceKeys.list, queryFn: api.getInvoices })
export const useInvoice = (orderId: string) =>
  useQuery({ queryKey: invoiceKeys.detail(orderId), queryFn: () => api.getInvoice(orderId), enabled: orderId.length > 0 })
export const useChangePassword = () => useMutation({ mutationFn: api.changePassword })
