import { Play, Pencil, Trash2, Loader2 } from 'lucide-react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDateTime } from '@/lib/format'
import { useDeleteRule, useTestRule, useUpdateRule } from './hooks'
import type { NotificationRule } from './types'

export function RuleTable({
  items,
  eventTypes,
  onEdit,
  canManage,
}: {
  items: NotificationRule[]
  eventTypes: Record<string, string>
  onEdit: (rule: NotificationRule) => void
  canManage: boolean
}) {
  const remove = useDeleteRule()
  const test = useTestRule()
  const update = useUpdateRule()

  const onDelete = (rule: NotificationRule) => {
    if (!window.confirm(`Delete "${rule.name}"? Delivery history for this rule will be kept.`)) return
    remove.mutate(rule.id)
  }

  const onToggle = (rule: NotificationRule, enabled: boolean) => {
    update.mutate({ id: rule.id, payload: { enabled } })
  }

  return (
    <Card>
      <CardHeader title="Rules" subtitle="One rule per event type, channel, and destination" />
      <CardBody className="p-0">
        {items.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-ink-muted">
            No rules yet. Create one to start delivering events.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {items.map((r) => (
              <div key={r.id} className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-ink">{r.name}</span>
                      <Badge tone={r.enabled ? 'success' : 'neutral'}>
                        {r.enabled ? 'Enabled' : 'Disabled'}
                      </Badge>
                      <Badge tone="neutral">{r.channel}</Badge>
                      <Badge tone="neutral">{r.minSeverity}+</Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {eventTypes[r.eventType] ?? r.eventType}
                    </p>
                    <p className="mt-1 text-[11px] text-ink-subtle">
                      Fired {r.fireCount} time{r.fireCount === 1 ? '' : 's'}
                      {r.lastFiredAt ? ` · last ${formatDateTime(r.lastFiredAt)}` : ''}
                    </p>
                  </div>
                  {canManage ? (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onToggle(r, !r.enabled)}
                        disabled={update.isPending}
                      >
                        {r.enabled ? 'Disable' : 'Enable'}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => test.mutate(r.id)}
                        disabled={test.isPending}
                      >
                        {test.isPending ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
                        Test
                      </Button>
                      <button
                        type="button"
                        onClick={() => onEdit(r)}
                        className="rounded p-1 text-ink-subtle hover:text-ink"
                        aria-label="Edit"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(r)}
                        className="rounded p-1 text-ink-subtle hover:text-danger"
                        aria-label="Delete"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardBody>
    </Card>
  )
}