import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { clsx } from 'clsx'
import { formatCurrency } from '@/lib/format'
import type { KubernetesWorkload } from './types'

export function WorkloadTable({ workloads }: { workloads: KubernetesWorkload[] }) {
  const overCount = workloads.filter((w) => w.overProvisioned).length
  const totalSavings = workloads.reduce((s, w) => s + w.potentialSavings, 0)

  return (
    <Card>
      <CardHeader
        title="Workloads"
        subtitle={overCount > 0 ? `${overCount} over-provisioned · ${formatCurrency(totalSavings)}/mo identified` : 'All workloads within request ratios'}
      />
      <CardBody className="p-0">
        <table className="w-full text-sm min-w-[880px]">
          <thead>
            <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-ink-muted">
              <th className="px-5 py-2 font-medium">Workload</th>
              <th className="px-5 py-2 font-medium">Kind</th>
              <th className="px-5 py-2 font-medium">Namespace</th>
              <th className="px-5 py-2 font-medium text-right">Replicas</th>
              <th className="px-5 py-2 font-medium text-right">CPU req</th>
              <th className="px-5 py-2 font-medium text-right">CPU used</th>
              <th className="px-5 py-2 font-medium text-right">Cost</th>
              <th className="px-5 py-2 font-medium text-right">Savings</th>
              <th className="px-5 py-2 font-medium text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {workloads.map((w) => (
              <tr key={w.id} className="border-b border-border last:border-b-0">
                <td className="px-5 py-2.5 text-ink font-medium">{w.name}</td>
                <td className="px-5 py-2.5 text-ink-muted text-xs">{w.kind}</td>
                <td className="px-5 py-2.5 text-ink-muted">{w.namespaceName}</td>
                <td className="px-5 py-2.5 text-right tabular-nums">{w.replicas}</td>
                <td className="px-5 py-2.5 text-right tabular-nums">{w.cpuRequestCores.toFixed(1)}</td>
                <td className="px-5 py-2.5 text-right tabular-nums">{w.cpuUsageAvgCores.toFixed(1)}</td>
                <td className="px-5 py-2.5 text-right tabular-nums">{formatCurrency(w.monthlyCost)}</td>
                <td className={clsx('px-5 py-2.5 text-right tabular-nums', w.potentialSavings > 0 ? 'text-success font-medium' : 'text-ink-subtle')}>
                  {w.potentialSavings > 0 ? formatCurrency(w.potentialSavings) : '—'}
                </td>
                <td className="px-5 py-2.5 text-center">
                  {w.overProvisioned ? (
                    <Badge tone="warning">Over-provisioned</Badge>
                  ) : (
                    <Badge tone="success">Healthy</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardBody>
    </Card>
  )
}