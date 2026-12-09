import { Input } from '@/components/ui/Input'
import { Select, type SelectOption } from '@/components/ui/Select'
import { TYPE_LABEL } from './queryParams'
import type {
  Provider,
  RecommendationQueryParams,
  RecommendationStatus,
  RecommendationType,
  RiskLevel,
} from './types'

const PROVIDER_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All providers' },
  { value: 'AWS', label: 'AWS' },
  { value: 'Azure', label: 'Azure' },
]

const TYPE_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All types' },
  ...(Object.keys(TYPE_LABEL) as RecommendationType[]).map((t) => ({ value: t, label: TYPE_LABEL[t] })),
]

const RISK_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'Any risk' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'BLOCKED', label: 'Blocked' },
]

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'Any status' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'deferred', label: 'Deferred' },
  { value: 'executed', label: 'Executed' },
]

export function RecommendationFilters({
  value,
  onChange,
}: {
  value: RecommendationQueryParams
  onChange: (next: RecommendationQueryParams) => void
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-surface px-4 py-3">
      <Input
        label="Search"
        leadingIcon
        placeholder="Title, resource, account"
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value, page: 1 })}
        className="w-full sm:w-72"
      />
      <Select
        label="Provider"
        value={value.provider}
        onChange={(v) => onChange({ ...value, provider: v as Provider | 'all', page: 1 })}
        options={PROVIDER_OPTIONS}
      />
      <Select
        label="Type"
        value={value.type}
        onChange={(v) => onChange({ ...value, type: v as RecommendationType | 'all', page: 1 })}
        options={TYPE_OPTIONS}
      />
      <Select
        label="Risk"
        value={value.risk}
        onChange={(v) => onChange({ ...value, risk: v as RiskLevel | 'all', page: 1 })}
        options={RISK_OPTIONS}
      />
      <Select
        label="Status"
        value={value.status}
        onChange={(v) => onChange({ ...value, status: v as RecommendationStatus | 'all', page: 1 })}
        options={STATUS_OPTIONS}
      />
    </div>
  )
}