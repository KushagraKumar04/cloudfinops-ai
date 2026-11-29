import { buildQuery, request, USE_MOCKS, withMockDelay } from '@/lib/api/client'
import type { Execution, ExecutionListResult, ExecutionMode } from './types'

export async function listExecutions(recommendationId: string): Promise<ExecutionListResult> {
  if (USE_MOCKS) return withMockDelay({ items: [], total: 0 })
  return request<ExecutionListResult>(`/executions${buildQuery({ recommendation_id: recommendationId })}`)
}

export async function createExecution(recommendationId: string, mode: ExecutionMode): Promise<Execution> {
  if (USE_MOCKS) throw new Error('Executions are not available in mock mode')
  return request<Execution>('/executions', {
    method: 'POST',
    body: JSON.stringify({ recommendationId, mode }),
  })
}

export async function rollbackExecution(id: string): Promise<Execution> {
  if (USE_MOCKS) throw new Error('Executions are not available in mock mode')
  return request<Execution>(`/executions/${id}/rollback`, { method: 'POST' })
}