import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { StateBlock } from '@/components/ui/StateBlock'
import { clsx } from 'clsx'
import { formatCurrency, formatPercent } from '@/lib/format'
import type { ServiceForecast } from './types'

export function ServiceForecastTable({
  data,
  isLoading,
  isError,
  onRetry,
}: {
  data: ServiceForecast[] | undefined
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}) {
  return (
    <Card>
      <CardHeader title="Forecast by service" subtitle="Projected spend for the selected horizon" />
      <CardBody className="p-0">
        {isLoading ? (
          <div className="space-y-2 px-5 pb-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-9 w-full" />
            ))}
          </div>
        ) : isError ? (
          <StateBlock
            variant="error"
            title="Could not load service forecast"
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
          <StateBlock variant="empty" title="No services in scope" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-2 font-medium">Service</th>
                <th className="px-5 py-2 font-medium">Provider</th>
                <th className="px-5 py-2 font-medium text-right">Current</th>
                <th className="px-5 py-2 font-medium text-right">Projected</th>
                <th className="px-5 py-2 font-medium">Share</th>
                <th className="px-5 py-2 font-medium text-right">Change</th>
              </tr>
            </thead>
            <tbody>
              {data.map((s) => (
                <tr key={s.name} className="border-b border-border last:border-b-0">
                  <td className="px-5 py-2.5 text-ink">{s.name}</td>
                  <td className="px-5 py-2.5 text-ink-muted">{s.provider}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{formatCurrency(s.current)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{formatCurrency(s.projected)}</td>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-24 rounded-full bg-surface-muted">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(2, Math.round(s.share * 100))}%` }} />
                      </div>
                      <span className="text-xs text-ink-muted tabular-nums">{Math.round(s.share * 100)}%</span>
                    </div>
                  </td>
                  <td
                    className={clsx(
                      'px-5 py-2.5 text-right tabular-nums',
                      s.changePct > 0 ? 'text-danger' : s.changePct < 0 ? 'text-success' : 'text-ink-muted',
                    )}
                  >
                    {formatPercent(s.changePct)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardBody>
    </Card>
  )
}