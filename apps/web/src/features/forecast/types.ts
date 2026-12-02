export type Provider = 'AWS' | 'Azure'
export type ProviderFilter = Provider | 'all'
export type Horizon = '30d' | '60d' | '90d'

export interface ForecastQueryParams {
  provider: ProviderFilter
  horizon: Horizon
  budget: number
}

export interface ForecastPoint {
  date: string
  actual: number | null
  forecast: number | null
  lower: number | null
  upper: number | null
}

export interface ForecastSummary {
  monthEndProjection: number
  monthEndLower: number
  monthEndUpper: number
  budget: number
  budgetUtilization: number
  breachProbability: number
  trendDirection: 'up' | 'down' | 'flat'
  trendPct: number
  confidence: number
  currency: string
  horizon: Horizon
  asOf: string
}

export interface ServiceForecast {
  name: string
  provider: Provider
  current: number
  projected: number
  changePct: number
  share: number
}

export interface ForecastScenario {
  id: string
  label: string
  description: string
  monthlyDelta: number
  newProjection: number
  budgetStatus: 'under' | 'near' | 'over'
  actions: string[]
}