import { Badge } from '@/components/ui/Badge'
import type { ResourceStatus } from './types'

const TONE: Record<ResourceStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
  running: 'success',
  active: 'success',
  available: 'success',
  online: 'success',
  'in-use': 'accent',
  stopped: 'neutral',
  unattached: 'warning',
}

export function ResourceStatusBadge({ status }: { status: ResourceStatus }) {
  return <Badge tone={TONE[status]}>{status}</Badge>
}