export type RecommendationStatus = 'pending' | 'approved' | 'rejected' | 'deferred' | 'executed'
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'BLOCKED'
export type RecommendationType =
  | 'compute.rightsizing'
  | 'compute.idle'
  | 'storage.unattached'
  | 'storage.tiering'
  | 'network.unused_eip'
  | 'database.rightsizing'
export type Provider = 'AWS' | 'Azure'
export type RecommendationSortKey = 'createdAt' | 'estimatedMonthlySavings' | 'risk' | 'confidence'
export type SortDir = 'asc' | 'desc'

export interface Evidence {
  label: string
  value: string
  source: string
}

export interface StateKV {
  key: string
  value: string
}

export interface HistoryEntry {
  at: string
  actor: string
  action: string
  reason?: string
}

export interface Recommendation {
  id: string
  resourceId: string
  resourceName: string
  resourceType: string
  provider: Provider
  accountName: string
  region: string
  environment: 'production' | 'staging' | 'development' | 'sandbox'
  type: RecommendationType
  typeLabel: string
  title: string
  summary: string
  status: RecommendationStatus
  risk: RiskLevel
  riskReasons: string[]
  confidence: number
  currentMonthlyCost: number
  estimatedMonthlyCost: number
  estimatedMonthlySavings: number
  currency: string
  calculationBasis: string[]
  evidence: Evidence[]
  currentState: StateKV[]
  proposedState: StateKV[]
  impact: {
    availability: string
    security: string
    operational: string
  }
  implementationPlan: string[]
  createdAt: string
  updatedAt: string
  history: HistoryEntry[]
}

export interface RecommendationQueryParams {
  search: string
  provider: Provider | 'all'
  type: RecommendationType | 'all'
  risk: RiskLevel | 'all'
  status: RecommendationStatus | 'all'
  sortKey: RecommendationSortKey
  sortDir: SortDir
  page: number
  pageSize: number
}

export interface RecommendationListResult {
  items: Recommendation[]
  total: number
  page: number
  pageSize: number
  totals: {
    pending: number
    approved: number
    rejected: number
    deferred: number
    savingsPending: number
    savingsApproved: number
  }
}

export interface RecommendationDecision {
  action: 'approve' | 'reject' | 'defer'
  reason?: string
}

export interface BulkActionResult {
  succeeded: string[]
  failed: { id: string; error: string }[]
  total: number
  succeededCount: number
  failedCount: number
}

export function confidenceLabel(c: number): 'HIGH' | 'MEDIUM' | 'LOW' {
  if (c >= 0.85) return 'HIGH'
  if (c >= 0.65) return 'MEDIUM'
  return 'LOW'
}