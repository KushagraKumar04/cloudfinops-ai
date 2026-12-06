import { useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select, type SelectOption } from '@/components/ui/Select'
import { Modal } from '@/components/ui/Modal'
import { Toggle } from '@/components/ui/Toggle'
import { useCreateRule, useUpdateRule } from './hooks'
import type { Channel, NotificationRule, RulePayload, Severity } from './types'

const CHANNEL_OPTIONS: SelectOption[] = [
  { value: 'email', label: 'Email' },
  { value: 'webhook', label: 'Webhook' },
]

const SEVERITY_OPTIONS: SelectOption[] = [
  { value: 'info', label: 'Info and above' },
  { value: 'warning', label: 'Warning and above' },
  { value: 'critical', label: 'Critical only' },
]

export function RuleForm({
  open,
  onClose,
  rule,
  eventTypes,
}: {
  open: boolean
  onClose: () => void
  rule: NotificationRule | null
  eventTypes: Record<string, string>
}) {
  const isEdit = rule !== null
  const [name, setName] = useState(rule?.name ?? '')
  const [description, setDescription] = useState(rule?.description ?? '')
  const [eventType, setEventType] = useState(rule?.eventType ?? Object.keys(eventTypes)[0] ?? '')
  const [channel, setChannel] = useState<Channel>(rule?.channel ?? 'email')
  const [minSeverity, setMinSeverity] = useState<Severity>(rule?.minSeverity ?? 'warning')
  const [enabled, setEnabled] = useState(rule?.enabled ?? true)

  const dest = (rule?.destination ?? {}) as Record<string, unknown>
  const initialTo = Array.isArray(dest.to) ? (dest.to as string[]).join(', ') : ''
  const initialCc = Array.isArray(dest.cc) ? (dest.cc as string[]).join(', ') : ''
  const initialUrl = typeof dest.url === 'string' ? dest.url : ''

  const [to, setTo] = useState(initialTo)
  const [cc, setCc] = useState(initialCc)
  const [url, setUrl] = useState(initialUrl)

  const create = useCreateRule()
  const update = useUpdateRule()
  const busy = create.isPending || update.isPending

  const canSubmit =
    name.trim().length > 0 &&
    eventType.length > 0 &&
    (channel === 'email' ? to.trim().length > 0 : url.startsWith('http'))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    const destination =
      channel === 'email'
        ? {
            to: to.split(',').map((s) => s.trim()).filter(Boolean),
            cc: cc.split(',').map((s) => s.trim()).filter(Boolean),
          }
        : { url: url.trim() }

    const payload: RulePayload = {
      name: name.trim(),
      description: description.trim(),
      eventType,
      channel,
      destination,
      minSeverity,
      enabled,
    }

    if (isEdit && rule) {
      await update.mutateAsync({ id: rule.id, payload })
    } else {
      await create.mutateAsync(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit notification rule' : 'New notification rule'}
      description="Rules match events by type and minimum severity, then deliver through the selected channel."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" onClick={submit} disabled={busy || !canSubmit}>
            {busy ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 size={13} className="animate-spin" /> Saving
              </span>
            ) : isEdit ? (
              'Save changes'
            ) : (
              'Create rule'
            )}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />

        <Input
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <Select
          label="Event"
          value={eventType}
          onChange={setEventType}
          options={Object.entries(eventTypes).map(([value, label]) => ({ value, label }))}
        />

        <Select
          label="Channel"
          value={channel}
          onChange={(v) => setChannel(v as Channel)}
          options={CHANNEL_OPTIONS}
        />

        <Select
          label="Minimum severity"
          value={minSeverity}
          onChange={(v) => setMinSeverity(v as Severity)}
          options={SEVERITY_OPTIONS}
        />

        {channel === 'email' ? (
          <>
            <Input
              label="To (comma separated)"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="finops@acme.io, security@acme.io"
            />
            <Input
              label="Cc (optional)"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
              placeholder="cloud-ops@acme.io"
            />
          </>
        ) : (
          <Input
            label="Webhook URL"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://hooks.slack.com/services/..."
          />
        )}

        <div className="pt-2 border-t border-border">
          <Toggle
            checked={enabled}
            onChange={setEnabled}
            label="Enabled"
            description="Disabled rules are ignored during dispatch."
          />
        </div>
      </form>
    </Modal>
  )
}