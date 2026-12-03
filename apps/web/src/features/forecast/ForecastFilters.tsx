import { Input } from '@/components/ui/Input'
import { Select, type SelectOption } from '@/components/ui/Select'
import { Tabs } from '@/components/ui/Tabs'
import type { ForecastQueryParams, Horizon, ProviderFilter } from './types'

const HORIZON_ITEMS: { value: Horizon; label: string }[] = [
  { value: '30d', label: '30D' },
  { value: '60d', label: '60D' },
  { value: '90d', label: '90D' },
]

const PROVIDER_OPTIONS: SelectOption[] = [
  { value: 'all', label: 'All providers' },
  { value: 'AWS', label: 'AWS' },
  { value: 'Azure', label: 'Azure' },
]

export function ForecastFilters({
  value,
  onChange,
}: {
  value: ForecastQueryParams
  onChange: (next: ForecastQueryParams) => void
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-md border border-border bg-surface px-4 py-3">
      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-ink-muted uppercase tracking-wide">Horizon</span>
        <Tabs<Horizon>
          ariaLabel="Forecast horizon"
          value={value.horizon}
          onChange={(horizon) => onChange({ ...value, horizon })}
          items={HORIZON_ITEMS}
        />
      </div>
      <Select
        label="Provider"
        value={value.provider}
        onChange={(v) => onChange({ ...value, provider: v as ProviderFilter })}
        options={PROVIDER_OPTIONS}
      />
      <Input
        label="Monthly budget"
        type="number"
        min={0}
        value={String(value.budget)}
        onChange={(e) => {
          const n = Number(e.target.value)
          if (Number.isFinite(n) && n >= 0) onChange({ ...value, budget: n })
        }}
        className="w-full sm:w-40"
      />
    </div>
  )
}