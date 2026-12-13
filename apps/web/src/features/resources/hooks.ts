import { useQuery } from '@tanstack/react-query'
import { resourceKeys } from '@/lib/api/queryKeys'
import { getResource, getResourceCostHistory, listResources } from './api'
import type { ResourceQueryParams } from './types'

export function useResourceList(q: ResourceQueryParams) {
  return useQuery({
    queryKey: resourceKeys.list(q),
    queryFn: () => listResources(q),
  })
}

export function useResource(id: string | undefined) {
  return useQuery({
    queryKey: resourceKeys.detail(id ?? ''),
    queryFn: () => getResource(id as string),
    enabled: Boolean(id),
  })
}

export function useResourceCostHistory(id: string | undefined, days = 30) {
  return useQuery({
    queryKey: resourceKeys.costHistory(id ?? '', days),
    queryFn: () => getResourceCostHistory(id as string, days),
    enabled: Boolean(id),
  })
}