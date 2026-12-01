export type ExecutionMode = 'dry_run' | 'apply'
export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'blocked' | 'rolled_back'

export interface ExecutionPolicyResult {
  allowed: boolean
  risk: string
  reasons: string[]
  requiresApproval: boolean
  blockAutoExecution: boolean
  requiresSecurityReview: boolean
  action: string
}

export interface PreconditionCheck {
  name: string
  passed: boolean
  detail: string
}

export interface Execution {
  id: string
  recommendationId: string
  action: string
  mode: ExecutionMode
  status: ExecutionStatus
  idempotencyKey: string
  executedBy: string
  policyResult: ExecutionPolicyResult
  preconditions: PreconditionCheck[]
  dryRunResult: Record<string, unknown>
  verification: Record<string, unknown>
  result: Record<string, unknown>
  rollbackReference: string | null
  rollbackStatus: string | null
  rollbackAt: string | null
  startedAt: string | null
  completedAt: string | null
  createdAt: string
}

export interface ExecutionListResult {
  items: Execution[]
  total: number
}