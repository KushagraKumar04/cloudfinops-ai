import { Input } from '@/components/ui/Input'
import { Select, type SelectOption } from '@/components/ui/Select'
import { MOCK_REGIONS, MOCK_SERVICES } from './mocks'
import type {
  EnvironmentFilter,
  ProviderFilter,
  ResourceQueryParams,
  StatusFilter,
} from './types'

const PROVIDER_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All providers' },
  { value: 'AWS', label: 'AWS' },
  { value: 'Azure', label: 'Azure' },
]

const ENVIRONMENT_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All envs' },
  { value: 'production', label: 'Production' },
  { value: 'staging', label: 'Staging' },
  { value: 'development', label: 'Development' },
  { value: 'sandbox', label: 'Sandbox' },
]

const STATUS_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All statuses' },
  { value: 'running', label: 'Running' },
  { value: 'stopped', label: 'Stopped' },
  { value: 'available', label: 'Available' },
  { value: 'in-use', label: 'In use' },
  { value: 'unattached', label: 'Unattached' },
  { value: 'active', label: 'Active' },
  { value: 'online', label: 'Online' },
]

const SERVICE_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All services' },
  ...MOCK_SERVICES.map((s) => ({ value: s, label: s })),
]

const REGION_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All regions' },
  ...MOCK_REGIONS.map((r) => ({ value: r, label: r })),
]

export function ResourceFilters({
  value,
  onChange,
}: {
  value: ResourceQueryParams
  onChange: (next: ResourceQueryParams) => void
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-surface px-4 py-3">
      <Input
        label="Search"
        leadingIcon
        placeholder="Name, cloud ID, type, application"
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value, page: 1 })}
        className="w-full sm:w-72"
      />
      <Select
        label="Provider"
        value={value.provider}
        onChange={(v) => onChange({ ...value, provider: v as ProviderFilter, page: 1 })}
        options={PROVIDER_OPTIONS}
      />
      <Select
        label="Service"
        value={value.service}
        onChange={(service) => onChange({ ...value, service, page: 1 })}
        options={SERVICE_OPTIONS}
      />
      <Select
        label="Region"
        value={value.region}
        onChange={(region) => onChange({ ...value, region, page: 1 })}
        options={REGION_OPTIONS}
      />
      <Select
        label="Environment"
        value={value.environment}
        onChange={(v) => onChange({ ...value, environment: v as EnvironmentFilter, page: 1 })}
        options={ENVIRONMENT_OPTIONS}
      />
      <Select
        label="Status"
        value={value.status}
        onChange={(v) => onChange({ ...value, status: v as StatusFilter, page: 1 })}
        options={STATUS_OPTIONS}
      />
    </div>
  )
}