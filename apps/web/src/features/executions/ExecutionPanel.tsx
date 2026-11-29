import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, Play, RotateCcw, ShieldAlert } from 'lucide-react'
import { clsx } from 'clsx'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { StateBlock } from '@/components/ui/StateBlock'
import { formatDateTime } from '@/lib/format'
import { USE_MOCKS } from '@/lib/api/client'
import { useAuth } from '@/features/auth/useAuth'
import { useCreateExecution, useExecutions, useRollbackExecution } from './hooks'
import type { Execution, ExecutionStatus } from './types'

const STATUS_TONE: Record<ExecutionStatus, 'neutral' | 'accent' | 'success' | 'warning' | 'danger'> = {
  pending: 'neutral',
  running: 'accent',
  completed: 'success',
  failed: 'danger',
  blocked: 'warning',
  rolled_back: 'neutral',
}

export function ExecutionPanel({ recommendationId, status }: { recommendationId: string; status: string }) {
  const executions = useExecutions(recommendationId)
  const create = useCreateExecution(recommendationId)
  const rollback = useRollbackExecution(recommendationId)
  const [lastError, setLastError] = useState<string | null>(null)
  const { can } = useAuth()
  const canExecute = can('execute')

  const run = (mode: 'dry_run' | 'apply') => {
    setLastError(null)
    create.mutate(mode, {
      onError: (err) => setLastError((err as Error).message),
    })
  }

  const onRollback = (id: string) => {
    setLastError(null)
    rollback.mutate(id, {
      onError: (err) => setLastError((err as Error).message),
    })
  }

  const applyEnabled = status === 'approved' && !USE_MOCKS && canExecute

  return (
    <Card>
      <CardHeader
        title="Execution"
        subtitle="Dry run first, then apply. Every step is policy-gated and audited."
        action={
          applyEnabled ? (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => run('dry_run')}
                disabled={create.isPending}
              >
                {create.isPending && create.variables === 'dry_run' ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 size={13} className="animate-spin" /> Running
                  </span>
                ) : (
                  <><Play size={13} /> Dry run</>
                )}
              </Button>
              <Button
                size="sm"
                variant="primary"
                onClick={() => run('apply')}
                disabled={create.isPending}
              >
                {create.isPending && create.variables === 'apply' ? (
                  <span className="inline-flex items-center gap-1.5">
                    <Loader2 size={13} className="animate-spin" /> Applying
                  </span>
                ) : (
                  <><Play size={13} /> Apply</>
                )}
              </Button>
            </div>
          ) : null
        }
      />
      <CardBody className="pt-0 space-y-4">
        {status !== 'approved' ? (
          <StateBlock
            variant="empty"
            title="Approval required"
            description="Approve this recommendation to enable a dry run and apply."
          />
        ) : !canExecute ? (
          <StateBlock
            variant="empty"
            title="Execution disabled for your role"
            description="Ask an admin to run the dry run and apply steps."
          />
        ) : USE_MOCKS ? (
          <StateBlock
            variant="empty"
            title="Executions disabled in mock mode"
            description="Switch VITE_USE_MOCKS=false and connect a real cloud account to execute."
          />
        ) : executions.isLoading ? (
          <Skeleton className="h-24 w-full" />
        ) : executions.isError ? (
          <StateBlock variant="error" title="Could not load executions" />
        ) : !executions.data || executions.data.items.length === 0 ? (
          <p className="text-xs text-ink-muted">No executions yet. Start with a dry run.</p>
        ) : (
          <ol className="space-y-3">
            {executions.data.items.map((e) => (
              <ExecutionRow
                key={e.id}
                execution={e}
                onRollback={onRollback}
                rollingBack={rollback.isPending && rollback.variables === e.id}
              />
            ))}
          </ol>
        )}

        {lastError ? <p className="text-xs text-danger">{lastError}</p> : null}
      </CardBody>
    </Card>
  )
}

function ExecutionRow({
  execution,
  onRollback,
  rollingBack,
}: {
  execution: Execution
  onRollback: (id: string) => void
  rollingBack: boolean
}) {
  const [open, setOpen] = useState(false)
  const canRollback = execution.mode === 'apply' && execution.status === 'completed' && !!execution.rollbackReference

  return (
    <li className="rounded border border-border bg-surface">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-ink">{execution.action}</span>
            <Badge tone={STATUS_TONE[execution.status]}>{execution.status}</Badge>
            <Badge tone="neutral">{execution.mode}</Badge>
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">
            {formatDateTime(execution.createdAt)} · {execution.executedBy || 'system'}
          </p>
        </div>
        <span className="text-[11px] text-ink-subtle font-mono truncate max-w-[180px]">
          {execution.idempotencyKey}
        </span>
      </button>

      {open ? (
        <div className="border-t border-border px-4 py-3 space-y-3">
          <Section title="Policy">
            {execution.policyResult.allowed ? (
              <div className="flex items-start gap-2 text-xs text-ink">
                <CheckCircle2 size={13} className="text-success mt-0.5" />
                <span>Allowed · risk {execution.policyResult.risk}</span>
              </div>
            ) : (
              <div className="flex items-start gap-2 text-xs text-ink">
                <ShieldAlert size={13} className="text-warning mt-0.5" />
                <div className="space-y-0.5">
                  <p>Blocked</p>
                  <ul className="list-disc list-inside text-ink-muted space-y-0.5">
                    {execution.policyResult.reasons.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </Section>

          <Section title="Preconditions">
            <ul className="space-y-1 text-xs">
              {execution.preconditions.map((c, i) => (
                <li key={i} className="flex items-start gap-2">
                  {c.passed ? (
                    <CheckCircle2 size={12} className="text-success mt-0.5" />
                  ) : (
                    <AlertTriangle size={12} className="text-danger mt-0.5" />
                  )}
                  <span className="text-ink-muted">
                    <span className="text-ink">{c.name}</span> · {c.detail}
                  </span>
                </li>
              ))}
            </ul>
          </Section>

          {execution.result && Object.keys(execution.result).length > 0 ? (
            <Section title="Result">
              <pre className="text-[11px] font-mono whitespace-pre-wrap break-all bg-surface-muted rounded px-2 py-1.5">
{JSON.stringify(execution.result, null, 2)}
              </pre>
            </Section>
          ) : null}

          {execution.verification && Object.keys(execution.verification).length > 0 ? (
            <Section title="Verification">
              <pre className="text-[11px] font-mono whitespace-pre-wrap break-all bg-surface-muted rounded px-2 py-1.5">
{JSON.stringify(execution.verification, null, 2)}
              </pre>
            </Section>
          ) : null}

          {execution.rollbackReference ? (
            <Section title="Rollback reference">
              <p className="text-[11px] font-mono text-ink-muted break-all">{execution.rollbackReference}</p>
            </Section>
          ) : null}

          {canRollback ? (
            <div className="pt-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onRollback(execution.id)}
                disabled={rollingBack}
                className={clsx(rollingBack ? 'opacity-70' : '')}
              >
                {rollingBack ? <Loader2 size={13} className="animate-spin" /> : <RotateCcw size={13} />}
                {rollingBack ? 'Rolling back…' : 'Rollback'}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide font-medium text-ink-muted">{title}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  )
}