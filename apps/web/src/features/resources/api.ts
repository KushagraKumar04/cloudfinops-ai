import { buildQuery, request, USE_MOCKS, withMockDelay } from '@/lib/api/client'
import { getMockResource, mockResourceList } from './mocks'
import type {
  Resource,
  ResourceCostPoint,
  ResourceListResult,
  ResourceQueryParams,
} from './types'

function toBackendParams(q: ResourceQueryParams) {
  return {
    q: q.search || undefined,
    provider: q.provider === 'all' ? undefined : q.provider,
    service: q.service === 'all' ? undefined : q.service,
    region: q.region === 'all' ? undefined : q.region,
    environment: q.environment === 'all' ? undefined : q.environment,
    status: q.status === 'all' ? undefined : q.status,
    sort_key: q.sortKey,
    sort_dir: q.sortDir,
    page: q.page,
    page_size: q.pageSize,
  }
}

export async function listResources(q: ResourceQueryParams): Promise<ResourceListResult> {
  if (USE_MOCKS) return withMockDelay(mockResourceList(q))
  return request<ResourceListResult>(`/resources${buildQuery(toBackendParams(q))}`)
}

export async function getResource(id: string): Promise<Resource> {
  if (USE_MOCKS) {
    const r = getMockResource(id)
    if (!r) throw new Error('Resource not found')
    return withMockDelay(r)
  }
  return request<Resource>(`/resources/${id}`)
}

export async function getResourceCostHistory(
  id: string,
  days = 30,
): Promise<ResourceCostPoint[]> {
  if (USE_MOCKS) {
    const r = getMockResource(id)
    const daily = r ? r.monthlyCost / 30 : 0
    const out: ResourceCostPoint[] = []
    const today = new Date()
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(today.getDate() - i)
      const dow = d.getDay()
      const weekend = dow === 0 || dow === 6 ? 0.82 : 1
      const trend = 1 + ((days - i) / days) * 0.15
      const noise = 1 + (Math.sin(i * 3.7) * 0.08)
      out.push({
        date: d.toISOString().slice(0, 10),
        cost: Math.round(daily * weekend * trend * noise * 100) / 100,
      })
    }
    return withMockDelay(out)
  }
  return request<ResourceCostPoint[]>(`/costs/by-resource/${id}?days=${days}`)
}