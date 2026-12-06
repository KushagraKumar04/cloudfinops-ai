import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { formatDateTime } from '@/lib/format'
import type { DeliveryStatus, NotificationDelivery } from './types'

const STATUS_TONE: Record<DeliveryStatus, 'success' | 'warning' | 'danger'> = {
  delivered: 'success',
  suppressed: 'warning',
  failed: 'danger',
}

export function DeliveryTable({ items }: { items: NotificationDelivery[] }) {
  return (
    <Card>
      <CardHeader title="Recent deliveries" subtitle="Last 100 events across all rules" />
      <CardBody className="p-0">
        {items.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-ink-muted">
            No deliveries yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[800px]">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-ink-muted">
                  <th className="px-5 py-2 font-medium">When</th>
                  <th className="px-5 py-2 font-medium">Event</th>
                  <th className="px-5 py-2 font-medium">Channel</th>
                  <th className="px-5 py-2 font-medium">Subject</th>
                  <th className="px-5 py-2 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {items.map((d) => (
                  <tr key={d.id} className="border-b border-border last:border-b-0">
                    <td className="px-5 py-2.5 text-ink-muted text-xs whitespace-nowrap">
                      {formatDateTime(d.createdAt)}
                    </td>
                    <td className="px-5 py-2.5 text-ink-muted text-xs">{d.eventType}</td>
                    <td className="px-5 py-2.5 text-ink-muted text-xs">{d.channel}</td>
                    <td className="px-5 py-2.5 text-ink truncate max-w-md">{d.subject}</td>
                    <td className="px-5 py-2.5 text-center">
                      <Badge tone={STATUS_TONE[d.status]}>{d.status}</Badge>
                      {d.error ? (
                        <p className="mt-1 text-[10px] text-ink-subtle truncate max-w-[240px] mx-auto" title={d.error}>
                          {d.error}
                        </p>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  )
}