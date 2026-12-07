import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { notificationKeys } from '@/lib/api/queryKeys'
import {
  createRule,
  deleteRule,
  listDeliveries,
  listRules,
  markAllNotificationsRead,
  markNotificationRead,
  testRule,
  updateRule,
} from './api'
import type { RulePayload } from './types'

export function useRules() {
  return useQuery({ queryKey: notificationKeys.rules(), queryFn: listRules })
}

export function useDeliveries(status?: string) {
  return useQuery({
    queryKey: notificationKeys.deliveries(status ?? 'all'),
    queryFn: () => listDeliveries(status),
  })
}

export function useRecentNotifications(limit = 5) {
  return useQuery({
    queryKey: notificationKeys.recent(limit),
    queryFn: () => listDeliveries('all', limit),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  })
}

export function useMarkNotificationRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useMarkAllNotificationsRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useCreateRule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: RulePayload) => createRule(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useUpdateRule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<RulePayload> }) =>
      updateRule(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useDeleteRule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteRule(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}

export function useTestRule() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => testRule(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: notificationKeys.all }),
  })
}