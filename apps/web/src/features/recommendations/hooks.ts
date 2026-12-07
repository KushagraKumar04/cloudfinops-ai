import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { recommendationKeys } from '@/lib/api/queryKeys'
import {
  bulkDecideRecommendations,
  decideRecommendation,
  getRecommendation,
  listRecommendations,
} from './api'
import type { RecommendationDecision, RecommendationQueryParams } from './types'

export function useRecommendationList(q: RecommendationQueryParams) {
  return useQuery({
    queryKey: recommendationKeys.list(q),
    queryFn: () => listRecommendations(q),
  })
}

export function useRecommendation(id: string | undefined) {
  return useQuery({
    queryKey: recommendationKeys.detail(id ?? ''),
    queryFn: () => getRecommendation(id as string),
    enabled: Boolean(id),
  })
}

export function useRecommendationDecision(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (decision: RecommendationDecision) => decideRecommendation(id, decision),
    onSuccess: (updated) => {
      qc.setQueryData(recommendationKeys.detail(updated.id), updated)
      qc.invalidateQueries({ queryKey: recommendationKeys.all })
    },
  })
}

export function useBulkDecideRecommendations() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      ids,
      action,
      reason,
    }: {
      ids: string[]
      action: 'approve' | 'reject' | 'defer'
      reason?: string
    }) => bulkDecideRecommendations(ids, action, reason),
    onSuccess: () => qc.invalidateQueries({ queryKey: recommendationKeys.all }),
  })
}