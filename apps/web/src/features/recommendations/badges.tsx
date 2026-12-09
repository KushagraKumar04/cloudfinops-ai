import { Badge } from '@/components/ui/Badge'
import type { RecommendationStatus, RiskLevel } from './types'

const RISK_TONE: Record<RiskLevel, 'neutral' | 'success' | 'warning' | 'danger'> = {
  LOW: 'success',
  MEDIUM: 'warning',
  HIGH: 'danger',
  BLOCKED: 'neutral',
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  return <Badge tone={RISK_TONE[risk]}>{risk} risk</Badge>
}

const STATUS_TONE: Record<RecommendationStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
  deferred: 'neutral',
  executed: 'accent',
}

export function StatusBadge({ status }: { status: RecommendationStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{status}</Badge>
}