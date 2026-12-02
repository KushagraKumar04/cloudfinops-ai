import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { StateBlock } from '@/components/ui/StateBlock'
import { clsx } from 'clsx'
import { formatCurrency } from '@/lib/format'
import type { ForecastScenario } from './types'

const STATUS_TONE: Record<ForecastScenario['budgetStatus'], 'success' | 'warning' | 'danger'> = {
  under: 'success',
  near: 'warning',
  over: 'danger',
}

const STATUS_LABEL: Record<ForecastScenario['budgetStatus'], string> = {
  under: 'Under budget',
  near: 'Near budget',
  over: 'Over budget',
}

export function ScenarioList({
  data,
  budget,
  isLoading,
  isError,
  onRetry,
}: {
  data: ForecastScenario[] | undefined
  budget: number
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}) {
  return (
    <Card>
      <CardHeader
        title="What-if scenarios"
        subtitle={`Compared to a ${formatCurrency(budget)} budget`}
      />
      <CardBody className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
        ) : isError ? (
          <StateBlock
            variant="error"
            title="Could not load scenarios"
            action={
              <button
                onClick={onRetry}
                className="rounded border border-border bg-surface px-3 py-1.5 text-xs font-medium hover:border-border-strong"
              >
                Retry
              </button>
            }
          />
        ) : !data || data.length === 0 ? (
          <StateBlock variant="empty" title="No scenarios" />
        ) : (
          data.map((s) => (
            <div key={s.id} className="border-b border-border last:border-b-0 pb-4 last:pb-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">{s.label}</p>
                  <p className="mt-0.5 text-xs text-ink-muted leading-relaxed">{s.description}</p>
                </div>
                <Badge tone={STATUS_TONE[s.budgetStatus]}>{STATUS_LABEL[s.budgetStatus]}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-medium text-ink-muted">New projection</p>
                  <p className="text-sm font-semibold tabular-nums">{formatCurrency(s.newProjection)}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-wide font-medium text-ink-muted">Delta</p>
                  <p
                    className={clsx(
                      'text-sm font-semibold tabular-nums',
                      s.monthlyDelta > 0 ? 'text-danger' : s.monthlyDelta < 0 ? 'text-success' : 'text-ink-muted',
                    )}
                  >
                    {s.monthlyDelta === 0 ? '—' : `${s.monthlyDelta > 0 ? '+' : ''}${formatCurrency(s.monthlyDelta)}`}
                  </p>
                </div>
              </div>
              {s.actions.length > 0 ? (
                <ul className="mt-2 space-y-0.5 text-xs text-ink-muted list-disc list-inside">
                  {s.actions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))
        )}
      </CardBody>
    </Card>
  )
}