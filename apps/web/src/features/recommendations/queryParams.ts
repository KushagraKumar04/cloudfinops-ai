import type {
  Provider,
  RecommendationQueryParams,
  RecommendationSortKey,
  RecommendationStatus,
  RecommendationType,
  RiskLevel,
  SortDir,
} from './types'

const PROVIDERS: Provider[] = ['AWS', 'Azure']
const TYPES: RecommendationType[] = [
  'compute.rightsizing',
  'compute.idle',
  'storage.unattached',
  'storage.tiering',
  'network.unused_eip',
  'database.rightsizing',
]
const RISKS: RiskLevel[] = ['LOW', 'MEDIUM', 'HIGH', 'BLOCKED']
const STATUSES: RecommendationStatus[] = ['pending', 'approved', 'rejected', 'deferred', 'executed']
const SORTS: RecommendationSortKey[] = ['createdAt', 'estimatedMonthlySavings', 'risk', 'confidence']
const DIRS: SortDir[] = ['asc', 'desc']

export function parseRecommendationQuery(search: URLSearchParams): RecommendationQueryParams {
  const provider = search.get('provider') as Provider | null
  const type = search.get('type') as RecommendationType | null
  const risk = search.get('risk') as RiskLevel | null
  const status = search.get('status') as RecommendationStatus | null
  const sortKey = search.get('sortKey') as RecommendationSortKey | null
  const sortDir = search.get('sortDir') as SortDir | null
  const page = Number(search.get('page') ?? '1')
  const pageSize = Number(search.get('pageSize') ?? '10')
  return {
    search: search.get('q') ?? '',
    provider: provider && PROVIDERS.includes(provider) ? provider : 'all',
    type: type && TYPES.includes(type) ? type : 'all',
    risk: risk && RISKS.includes(risk) ? risk : 'all',
    status: status && STATUSES.includes(status) ? status : 'all',
    sortKey: sortKey && SORTS.includes(sortKey) ? sortKey : 'createdAt',
    sortDir: sortDir && DIRS.includes(sortDir) ? sortDir : 'desc',
    page: Number.isFinite(page) && page > 0 ? page : 1,
    pageSize: Number.isFinite(pageSize) && pageSize > 0 ? Math.min(100, pageSize) : 10,
  }
}

export function serializeRecommendationQuery(q: RecommendationQueryParams): URLSearchParams {
  const p = new URLSearchParams()
  if (q.search) p.set('q', q.search)
  if (q.provider !== 'all') p.set('provider', q.provider)
  if (q.type !== 'all') p.set('type', q.type)
  if (q.risk !== 'all') p.set('risk', q.risk)
  if (q.status !== 'all') p.set('status', q.status)
  if (q.sortKey !== 'createdAt') p.set('sortKey', q.sortKey)
  if (q.sortDir !== 'desc') p.set('sortDir', q.sortDir)
  if (q.page !== 1) p.set('page', String(q.page))
  if (q.pageSize !== 10) p.set('pageSize', String(q.pageSize))
  return p
}

export const TYPE_LABEL: Record<RecommendationType, string> = {
  'compute.rightsizing': 'Compute rightsizing',
  'compute.idle': 'Idle compute',
  'storage.unattached': 'Unattached storage',
  'storage.tiering': 'Storage tiering',
  'network.unused_eip': 'Unused network',
  'database.rightsizing': 'Database rightsizing',
}