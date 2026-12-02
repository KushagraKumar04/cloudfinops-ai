import { request, USE_MOCKS, withMockDelay } from '@/lib/api/client'
import { MOCK_CLUSTER_DETAIL, MOCK_CLUSTER_LIST } from './mocks'
import type {
  ClusterDetailResult,
  ClusterListResult,
  KubernetesCostTrendPoint,
} from './types'

export async function listClusters(): Promise<ClusterListResult> {
  if (USE_MOCKS) return withMockDelay(MOCK_CLUSTER_LIST)
  return request<ClusterListResult>('/kubernetes/clusters')
}

export async function getCluster(id: string): Promise<ClusterDetailResult> {
  if (USE_MOCKS) return withMockDelay(MOCK_CLUSTER_DETAIL)
  return request<ClusterDetailResult>(`/kubernetes/clusters/${id}`)
}

export async function getClusterTrends(id: string, days = 30): Promise<KubernetesCostTrendPoint[]> {
  if (USE_MOCKS) return withMockDelay([])
  return request<KubernetesCostTrendPoint[]>(`/kubernetes/clusters/${id}/trends?days=${days}`)
}