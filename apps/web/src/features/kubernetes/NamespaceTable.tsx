import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { clsx } from 'clsx'
import { formatCurrency } from '@/lib/format'
import type { KubernetesNamespace } from './types'

export function NamespaceTable({ namespaces }: { namespaces: KubernetesNamespace[] }) {
  return (
    <Card>
      <CardHeader title="Namespaces" subtitle="Requested vs used resources, with monthly cost" />
      <CardBody className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-ink-muted">
              <th className="px-5 py-2 font-medium">Namespace</th>
              <th className="px-5 py-2 font-medium text-right">CPU req</th>
              <th className="px-5 py-2 font-medium text-right">CPU used</th>
              <th className="px-5 py-2 font-medium">CPU ratio</th>
              <th className="px-5 py-2 font-medium text-right">Memory req</th>
              <th className="px-5 py-2 font-medium text-right">Memory used</th>
              <th className="px-5 py-2 font-medium text-right">Cost</th>
            </tr>
          </thead>
          <tbody>
            {namespaces.map((n) => {
              const cpuRatio = n.cpuRequestCores > 0 ? n.cpuUsageAvgCores / n.cpuRequestCores : 0
              return (
                <tr key={n.id} className="border-b border-border last:border-b-0">
                  <td className="px-5 py-2.5 text-ink">{n.name}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{n.cpuRequestCores.toFixed(1)}</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{n.cpuUsageAvgCores.toFixed(1)}</td>
                  <td className="px-5 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-20 rounded-full bg-surface-muted">
                        <div
                          className={clsx(
                            'h-full rounded-full',
                            cpuRatio < 0.4 ? 'bg-danger' : cpuRatio < 0.7 ? 'bg-warning' : 'bg-success',
                          )}
                          style={{ width: `${Math.max(4, Math.round(Math.min(1, cpuRatio) * 100))}%` }}
                        />
                      </div>
                      <span className="text-xs text-ink-muted tabular-nums">{Math.round(cpuRatio * 100)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{n.memoryRequestGb.toFixed(1)} GB</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{n.memoryUsageAvgGb.toFixed(1)} GB</td>
                  <td className="px-5 py-2.5 text-right tabular-nums">{formatCurrency(n.monthlyCost)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </CardBody>
    </Card>
  )
}