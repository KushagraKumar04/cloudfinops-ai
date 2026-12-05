import { useQuery } from '@tanstack/react-query'
import { forecastKeys } from '@/lib/api/queryKeys'
import { getForecastSeries, getForecastSummary, getScenarios, getServiceForecast } from './api'
import type { ForecastQueryParams } from './types'

export function useForecastSummary(q: ForecastQueryParams) {
  return useQuery({ queryKey: forecastKeys.summary(q), queryFn: () => getForecastSummary(q) })
}

export function useForecastSeries(q: ForecastQueryParams) {
  return useQuery({ queryKey: forecastKeys.series(q), queryFn: () => getForecastSeries(q) })
}

export function useServiceForecast(q: ForecastQueryParams) {
  return useQuery({ queryKey: forecastKeys.byService(q), queryFn: () => getServiceForecast(q) })
}

export function useScenarios(q: ForecastQueryParams) {
  return useQuery({ queryKey: forecastKeys.scenarios(q), queryFn: () => getScenarios(q) })
}