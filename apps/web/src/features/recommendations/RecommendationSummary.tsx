import { Card } from '@/components/ui/Card'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { RecommendationListResult } from './types'

export function RecommendationSummary({ totals }: { totals: RecommendationListResult['totals'] }) {
  return (
    <Card className="px-5 py-4">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <div>
          <p className="text-[11px] font-medium text-ink-muted uppercase tracking-wide">Pending</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{formatNumber(totals.pending)}</p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-ink-muted uppercase tracking-wide">Pending savings</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-success">{formatCurrency(totals.savingsPending)}<span className="text-xs text-ink-muted font-normal"> /mo</span></p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-ink-muted uppercase tracking-wide">Approved</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{formatNumber(totals.approved)}</p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-ink-muted uppercase tracking-wide">Approved savings</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-success">{formatCurrency(totals.savingsApproved)}<span className="text-xs text-ink-muted font-normal"> /mo</span></p>
        </div>
        <div>
          <p className="text-[11px] font-medium text-ink-muted uppercase tracking-wide">Deferred</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{formatNumber(totals.deferred)}</p>
        </div>
      </div>
    </Card>
  )
}