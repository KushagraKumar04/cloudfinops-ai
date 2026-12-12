import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { StateBlock } from '@/components/ui/StateBlock'
import { Tabs } from '@/components/ui/Tabs'
import { formatCurrency } from '@/lib/format'
import { useResourceCostHistory } from './hooks'

type RangeKey = '30d' | '60d' | '90d'

const RANGE_ITEMS: { value: RangeKey; label: string }[] = [
  { value: '30d', label: '30D' },
  { value: '60d', label: '60D' },
  { value: '90d', label: '90D' },
]

const RANGE_DAYS: Record<RangeKey, number> = {
  '30d': 30,
  '60d': 60,
  '90d': 90,
}

export function CostHistoryChart({ resourceId }: { resourceId: string }) {
  const [rangeKey, setRangeKey] = useState<RangeKey>('30d')
  const days = RANGE_DAYS[rangeKey]
  const { data, isLoading, isError, refetch } = useResourceCostHistory(resourceId, days)

  const total = (data ?? []).reduce((s, p) => s + p.cost, 0)
  const daily = data && data.length > 0 ? total / data.length : 0

  return (
    <Card>
      <CardHeader
        title="Cost history"
        subtitle={`Total ${formatCurrency(total)} · average ${formatCurrency(daily)}/day`}
        action={
          <Tabs<RangeKey>
            ariaLabel="Cost history range"
            value={rangeKey}
            onChange={setRangeKey}
            items={RANGE_ITEMS}
          />
        }
      />
      <CardBody>
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : isError ? (
          <StateBlock
            variant="error"
            title="Could not load cost history"
            action={
              <button
                onClick={() => refetch()}
                className="rounded border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:border-border-strong"
              >
                Retry
              </button>
            }
          />
        ) : !data || data.length === 0 ? (
          <StateBlock
            variant="empty"
            title="No cost records"
            description="This resource has no billed usage in the selected range."
          />
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
                <defs>
                  <linearGradient id="costArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#EFEDE8" vertical={false} />
                <XAxis
                  dataKey="date"
                  tickFormatter={(d: string) => d.slice(5)}
                  stroke="#9A9A9A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={32}
                />
                <YAxis
                  stroke="#9A9A9A"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `$${v.toFixed(0)}`}
                />
                <Tooltip
                  contentStyle={{ border: '1px solid #E8E6E1', borderRadius: 6, fontSize: 12 }}
                  formatter={(v: number) => [formatCurrency(v, 'USD', 2), 'Cost']}
                  labelFormatter={(label) => label}
                />
                <Area
                  type="monotone"
                  dataKey="cost"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fill="url(#costArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardBody>
    </Card>
  )
}