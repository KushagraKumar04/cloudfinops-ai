import type {
  EnvironmentFilter,
  ProviderFilter,
  ResourceQueryParams,
  SortDir,
  SortKey,
  StatusFilter,
} from './types'

const VALID_PROVIDERS: ProviderFilter[] = ['all', 'AWS', 'Azure']
const VALID_ENVIRONMENTS: EnvironmentFilter[] = ['all', 'production', 'staging', 'development', 'sandbox']
const VALID_STATUSES: StatusFilter[] = [
  'all',
  'running',
  'stopped',
  'available',
  'in-use',
  'unattached',
  'active',
  'online',
]
const VALID_SORTS: SortKey[] = ['name', 'service', 'region', 'environment', 'monthlyCost', 'utilization']
const VALID_DIRS: SortDir[] = ['asc', 'desc']

export function parseResourceQuery(search: URLSearchParams): ResourceQueryParams {
  const provider = search.get('provider') as ProviderFilter | null
  const environment = search.get('environment') as EnvironmentFilter | null
  const status = search.get('status') as StatusFilter | null
  const sortKey = search.get('sortKey') as SortKey | null
  const sortDir = search.get('sortDir') as SortDir | null
  const page = Number(search.get('page') ?? '1')
  const pageSize = Number(search.get('pageSize') ?? '10')
  return {
    search: search.get('q') ?? '',
    provider: provider && VALID_PROVIDERS.includes(provider) ? provider : 'all',
    service: search.get('service') ?? 'all',
    region: search.get('region') ?? 'all',
    environment: environment && VALID_ENVIRONMENTS.includes(environment) ? environment : 'all',
    status: status && VALID_STATUSES.includes(status) ? status : 'all',
    sortKey: sortKey && VALID_SORTS.includes(sortKey) ? sortKey : 'monthlyCost',
    sortDir: sortDir && VALID_DIRS.includes(sortDir) ? sortDir : 'desc',
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.min(100, pageSize) : 10,
  }
}

export function serializeResourceQuery(q: ResourceQueryParams): URLSearchParams {
  const p = new URLSearchParams()
  if (q.search) p.set('q', q.search)
  if (q.provider !== 'all') p.set('provider', q.provider)
  if (q.service !== 'all') p.set('service', q.service)
  if (q.region !== 'all') p.set('region', q.region)
  if (q.environment !== 'all') p.set('environment', q.environment)
  if (q.status !== 'all') p.set('status', q.status)
  if (q.sortKey !== 'monthlyCost') p.set('sortKey', q.sortKey)
  if (q.sortDir !== 'desc') p.set('sortDir', q.sortDir)
  if (q.page !== 1) p.set('page', String(q.page))
  if (q.pageSize !== 10) p.set('pageSize', String(q.pageSize))
  return p
}