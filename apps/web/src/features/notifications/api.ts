import { request, USE_MOCKS, withMockDelay } from '@/lib/api/client'
import type {
  DeliveryListResult,
  NotificationRule,
  RuleListResult,
  RulePayload,
} from './types'

export async function listRules(): Promise<RuleListResult> {
  if (USE_MOCKS) return withMockDelay({ items: [], total: 0, eventTypes: {} })
  return request<RuleListResult>('/notifications/rules')
}

export async function createRule(payload: RulePayload): Promise<NotificationRule> {
  if (USE_MOCKS) throw new Error('Not available in mock mode')
  return request<NotificationRule>('/notifications/rules', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateRule(id: string, payload: Partial<RulePayload>): Promise<NotificationRule> {
  if (USE_MOCKS) throw new Error('Not available in mock mode')
  return request<NotificationRule>(`/notifications/rules/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export async function deleteRule(id: string): Promise<void> {
  if (USE_MOCKS) return withMockDelay(undefined)
  await request<void>(`/notifications/rules/${id}`, { method: 'DELETE' })
}

export async function testRule(id: string): Promise<void> {
  if (USE_MOCKS) return withMockDelay(undefined)
  await request(`/notifications/rules/${id}/test`, { method: 'POST' })
}

export async function listDeliveries(
  status?: string,
  limit = 100,
  unreadOnly = false,
): Promise<DeliveryListResult> {
  if (USE_MOCKS) return withMockDelay({ items: [], total: 0, unread: 0, totals: {} })
  const params = new URLSearchParams()
  if (status && status !== 'all') params.set('status', status)
  if (limit !== 100) params.set('limit', String(limit))
  if (unreadOnly) params.set('unread_only', 'true')
  const qs = params.toString()
  return request<DeliveryListResult>(`/notifications${qs ? `?${qs}` : ''}`)
}

export async function markNotificationRead(id: string): Promise<void> {
  if (USE_MOCKS) return withMockDelay(undefined)
  await request(`/notifications/${id}/read`, { method: 'POST' })
}

export async function markAllNotificationsRead(): Promise<{ markedRead: number }> {
  if (USE_MOCKS) return withMockDelay({ markedRead: 0 })
  return request<{ markedRead: number }>('/notifications/read-all', { method: 'POST' })
}