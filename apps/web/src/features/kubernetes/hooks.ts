import { useQuery } from '@tanstack/react-query'
import { kubernetesKeys } from '@/lib/api/queryKeys'
import { getCluster, getClusterTrends, listClusters } from './api'

export function useClusters() {
  return useQuery({ queryKey: kubernetesKeys.list(), queryFn: listClusters })
}

export function useCluster(id: string | undefined) {
  return useQuery({
    queryKey: kubernetesKeys.detail(id ?? ''),
    queryFn: () => getCluster(id as string),
    enabled: Boolean(id),
  })
}

export function useClusterTrends(id: string | undefined, days = 30) {
  return useQuery({
    queryKey: kubernetesKeys.trends(id ?? '', days),
    queryFn: () => getClusterTrends(id as string, days),
    enabled: Boolean(id),
  })
}