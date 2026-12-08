
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { formatCurrency } from '@/lib/format'
import { RiskBadge, StatusBadge } from './badges'
import { confidenceLabel, type Recommendation } from './types'

export function RecommendationCard({ rec }: { rec: Recommendation }) {
  return (
    <Link
      to={`/recommendations/${rec.id}`}
      className="block rounded-md border border-border bg-surface px-5 py-4 hover:border-border-strong transition-colors"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <RiskBadge risk={rec.risk} />
            <StatusBadge status={rec.status} />
            <Badge tone="neutral">{rec.provider}</Badge>
          </div>
          <p className="mt-2 text-sm font-medium text-ink">{rec.title}</p>
          <p className="mt-1 text-xs text-ink-muted truncate">
            {rec.resourceName} · {rec.resourceType} · {rec.region} · {rec.environment}
          </p>
          <p className="mt-2 text-xs text-ink-muted line-clamp-2 max-w-2xl">{rec.summary}</p>
        </div>
        <div className="sm:text-right shrink-0">
          <p className="text-lg font-semibold text-success tabular-nums">
            {formatCurrency(rec.estimatedMonthlySavings)}
          </p>
          <p className="text-[11px] text-ink-muted">estimated / mo</p>
          <div className="mt-2 flex sm:justify-end items-center gap-2 text-[11px] text-ink-muted">
            <span>Confidence {confidenceLabel(rec.confidence)}</span>
            <span className="text-ink-subtle">·</span>
            <span className="tabular-nums">{Math.round(rec.confidence * 100)}%</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <span className="text-[11px] text-ink-subtle">{rec.typeLabel}</span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
          View details <ArrowRight size={12} />
        </span>
      </div>
    </Link>
  )
}