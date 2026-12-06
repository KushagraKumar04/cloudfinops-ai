import { buildQuery, request, USE_MOCKS, withMockDelay } from '@/lib/api/client'
import { applyMockDecision, getMockRecommendation, mockRecommendationList } from './mocks'
import type {
  BulkActionResult,
  Recommendation,
  RecommendationDecision,
  RecommendationListResult,
  RecommendationQueryParams,
} from './types'

function toBackendParams(q: RecommendationQueryParams) {
  return {
    q: q.search || undefined,
    provider: q.provider === 'all' ? undefined : q.provider,
    type: q.type === 'all' ? undefined : q.type,
    risk: q.risk === 'all' ? undefined : q.risk,
    status: q.status === 'all' ? undefined : q.status,
    sort_key: q.sortKey,
    sort_dir: q.sortDir,
    page: q.page,
    page_size: q.pageSize,
  }
}

export async function listRecommendations(q: RecommendationQueryParams): Promise<RecommendationListResult> {
  if (USE_MOCKS) return withMockDelay(mockRecommendationList(q))
  return request<RecommendationListResult>(`/recommendations${buildQuery(toBackendParams(q))}`)
}

export async function getRecommendation(id: string): Promise<Recommendation> {
  if (USE_MOCKS) {
    const r = getMockRecommendation(id)
    if (!r) throw new Error('Recommendation not found')
    return withMockDelay(r)
  }
  return request<Recommendation>(`/recommendations/${id}`)
}

export async function bulkDecideRecommendations(
  ids: string[],
  action: 'approve' | 'reject' | 'defer',
  reason?: string,
): Promise<BulkActionResult> {
  if (USE_MOCKS) throw new Error('Not available in mock mode')
  return request<BulkActionResult>('/recommendations/bulk-decide', {
    method: 'POST',
    body: JSON.stringify({ ids, action, reason }),
  })
}

export async function decideRecommendation(id: string, decision: RecommendationDecision): Promise<Recommendation> {
  if (USE_MOCKS) return withMockDelay(applyMockDecision(id, decision))
  const path =
    decision.action === 'approve'
      ? `/recommendations/${id}/approve`
      : decision.action === 'reject'
        ? `/recommendations/${id}/reject`
        : `/recommendations/${id}/defer`
  return request<Recommendation>(path, {
    method: 'POST',
    body: JSON.stringify({ reason: decision.reason }),
  })
}