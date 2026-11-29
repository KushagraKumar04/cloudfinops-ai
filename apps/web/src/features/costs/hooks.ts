import { useQuery } from '@tanstack/react-query'
import { costKeys } from '@/lib/api/queryKeys'
import { getCostAnomalies, getCostBreakdown, getCostSummary, getCostTrend } from './api'
import type { BreakdownDimension, CostQueryParams } from './types'

export function useCostSummary(q: CostQueryParams) {
  return useQuery({
    queryKey: costKeys.summary(q),
    queryFn: () => getCostSummary(q),
  })
}

export function useCostTrend(q: CostQueryParams) {
  return useQuery({
    queryKey: costKeys.trend(q),
    queryFn: () => getCostTrend(q),
  })
}

export function useCostBreakdown(q: CostQueryParams, dim: BreakdownDimension) {
  return useQuery({
    queryKey: costKeys.breakdown(q, dim),
    queryFn: () => getCostBreakdown(q, dim),
  })
}

export function useCostAnomalies(q: CostQueryParams) {
  return useQuery({
    queryKey: costKeys.anomalies(q),
    queryFn: () => getCostAnomalies(q),
  })
}