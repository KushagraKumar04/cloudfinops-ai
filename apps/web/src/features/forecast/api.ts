import { buildQuery, request, USE_MOCKS, withMockDelay } from '@/lib/api/client'
import { mockForecastSeries, mockForecastSummary, mockScenarios, mockServiceForecast } from './mocks'
import type {
  ForecastPoint,
  ForecastQueryParams,
  ForecastScenario,
  ForecastSummary,
  ServiceForecast,
} from './types'

function toBackendParams(q: ForecastQueryParams) {
  return {
    provider: q.provider === 'all' ? undefined : q.provider,
    horizon: q.horizon,
    budget: q.budget,
  }
}

export async function getForecastSummary(q: ForecastQueryParams): Promise<ForecastSummary> {
  if (USE_MOCKS) return withMockDelay(mockForecastSummary(q))
  return request<ForecastSummary>(`/forecasts/summary${buildQuery(toBackendParams(q))}`)
}

export async function getForecastSeries(q: ForecastQueryParams): Promise<ForecastPoint[]> {
  if (USE_MOCKS) return withMockDelay(mockForecastSeries(q))
  return request<ForecastPoint[]>(`/forecasts/series${buildQuery(toBackendParams(q))}`)
}

export async function getServiceForecast(q: ForecastQueryParams): Promise<ServiceForecast[]> {
  if (USE_MOCKS) return withMockDelay(mockServiceForecast(q))
  return request<ServiceForecast[]>(`/forecasts/by-service${buildQuery(toBackendParams(q))}`)
}

export async function getScenarios(q: ForecastQueryParams): Promise<ForecastScenario[]> {
  if (USE_MOCKS) return withMockDelay(mockScenarios(q))
  return request<ForecastScenario[]>(`/forecasts/scenarios${buildQuery(toBackendParams(q))}`)
}