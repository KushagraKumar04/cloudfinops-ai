import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { recommendationKeys } from '@/lib/api/queryKeys'
import { createExecution, listExecutions, rollbackExecution } from './api'
import type { ExecutionMode } from './types'

export const executionKeys = {
  all: ['executions'] as const,
  list: (recommendationId: string) => [...executionKeys.all, 'list', recommendationId] as const,
}

export function useExecutions(recommendationId: string | undefined) {
  return useQuery({
    queryKey: executionKeys.list(recommendationId ?? ''),
    queryFn: () => listExecutions(recommendationId as string),
    enabled: Boolean(recommendationId),
  })
}

export function useCreateExecution(recommendationId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (mode: ExecutionMode) => createExecution(recommendationId, mode),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: executionKeys.list(recommendationId) })
      qc.invalidateQueries({ queryKey: recommendationKeys.detail(recommendationId) })
    },
  })
}

export function useRollbackExecution(recommendationId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => rollbackExecution(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: executionKeys.list(recommendationId) }),
  })
}