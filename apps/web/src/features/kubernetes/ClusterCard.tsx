import { Link } from 'react-router-dom'
import { Boxes, ChevronRight, AlertTriangle } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { KubernetesCluster } from './types'

export function ClusterCard({ cluster }: { cluster: KubernetesCluster }) {
  const overPct = cluster.workloadCount > 0 ? Math.round((cluster.overProvisionedCount / cluster.workloadCount) * 100) : 0

  return (
    <Link to={`/kubernetes/${cluster.id}`} className="block">
      <Card className="hover:border-border-strong transition-colors">
        <CardHeader
          title={cluster.name}
          subtitle={`${cluster.provider} · ${cluster.region} · v${cluster.version}`}
          action={
            <div className="flex items-center gap-2">
              <Badge tone={cluster.status === 'active' ? 'success' : 'warning'}>{cluster.status}</Badge>
              <ChevronRight size={14} className="text-ink-subtle" />
            </div>
          }
        />
        <CardBody className="pt-0 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="Nodes" value={formatNumber(cluster.nodeCount)} />
            <Stat label="Namespaces" value={formatNumber(cluster.namespaceCount)} />
            <Stat label="Workloads" value={formatNumber(cluster.workloadCount)} />
            <Stat label="Monthly cost" value={formatCurrency(cluster.monthlyCost)} />
          </div>

          {cluster.overProvisionedCount > 0 ? (
            <div className="flex items-start gap-2 rounded border border-warning-soft bg-warning-soft/60 px-3 py-2">
              <AlertTriangle size={13} className="mt-0.5 text-warning shrink-0" />
              <div className="text-xs">
                <p className="text-ink font-medium">
                  {cluster.overProvisionedCount} over-provisioned workload{cluster.overProvisionedCount === 1 ? '' : 's'} ({overPct}%)
                </p>
                <p className="text-ink-muted mt-0.5">
                  Estimated savings {formatCurrency(cluster.potentialSavings)}/mo by tuning requests and limits
                </p>
              </div>
            </div>
          ) : null}

          <div className="flex items-center gap-4 text-[11px] text-ink-muted">
            <span className="flex items-center gap-1.5">
              <Boxes size={11} />
              {cluster.totalCpuCores.toFixed(0)} vCPU · {cluster.totalMemoryGb.toFixed(0)} GB
            </span>
            <span className="text-ink-subtle">·</span>
            <span>{cluster.accountName}</span>
          </div>
        </CardBody>
      </Card>
    </Link>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide font-medium text-ink-muted">{label}</p>
      <p className="mt-0.5 text-sm text-ink tabular-nums">{value}</p>
    </div>
  )
}