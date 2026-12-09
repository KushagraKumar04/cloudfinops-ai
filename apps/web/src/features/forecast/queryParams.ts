import type { ForecastQueryParams, Horizon, ProviderFilter } from './types'

const VALID_PROVIDERS: ProviderFilter[] = ['all', 'AWS', 'Azure']
const VALID_HORIZONS: Horizon[] = ['30d', '60d', '90d']

export function parseForecastQuery(search: URLSearchParams): ForecastQueryParams {
  const provider = search.get('provider') as ProviderFilter | null
  const horizon = search.get('horizon') as Horizon | null
  const budget = Number(search.get('budget') ?? '220000')
  return {
    provider: provider && VALID_PROVIDERS.includes(provider) ? provider : 'all',
    horizon: horizon && VALID_HORIZONS.includes(horizon) ? horizon : '30d',
    budget: Number.isFinite(budget) && budget > 0 ? budget : 220000,
  }
}

export function serializeForecastQuery(q: ForecastQueryParams): URLSearchParams {
  const p = new URLSearchParams()
  if (q.provider !== 'all') p.set('provider', q.provider)
  if (q.horizon !== '30d') p.set('horizon', q.horizon)
  if (q.budget !== 220000) p.set('budget', String(q.budget))
  return p
}