export type Channel = 'email' | 'webhook'
export type Severity = 'info' | 'warning' | 'critical'
export type DeliveryStatus = 'delivered' | 'failed' | 'suppressed'

export interface NotificationRule {
  id: string
  name: string
  description: string
  eventType: string
  channel: Channel
  destination: Record<string, unknown>
  minSeverity: Severity
  enabled: boolean
  lastFiredAt: string | null
  fireCount: number
  createdAt: string
  updatedAt: string
}

export interface NotificationDelivery {
  id: string
  ruleId: string | null
  eventType: string
  severity: Severity
  channel: Channel
  subject: string
  body: string
  destination: Record<string, unknown>
  eventMetadata: Record<string, unknown>
  status: DeliveryStatus
  error: string | null
  attempt: number
  durationMs: number
  readAt: string | null
  createdAt: string
}

export interface RuleListResult {
  items: NotificationRule[]
  total: number
  eventTypes: Record<string, string>
}

export interface DeliveryListResult {
  items: NotificationDelivery[]
  total: number
  unread: number
  totals: Record<string, number>
}

export interface RulePayload {
  name: string
  description?: string
  eventType: string
  channel: Channel
  destination: Record<string, unknown>
  minSeverity?: Severity
  enabled?: boolean
}