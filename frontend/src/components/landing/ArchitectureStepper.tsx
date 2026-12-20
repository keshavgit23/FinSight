import { useRef, useState, type KeyboardEvent } from 'react'
import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  LockKeyhole,
  ShieldCheck,
  Workflow,
  type LucideIcon,
} from 'lucide-react'

type PipelineStep = {
  title: string
  shortTitle: string
  detail: string
  icon: LucideIcon
  code: string
  output: string
  metadata: string[]
}

const steps: PipelineStep[] = [
  {
    title: 'Scoped request & validation',
    shortTitle: 'Validate',
    detail:
      'Tenant membership and ADMIN / ANALYST role are verified before filters are validated and persisted.',
    icon: ShieldCheck,
    code: `POST /api/reports
Authorization: Bearer <access_token>

{
  "merchantId": "mrc_7f12",
  "status": "SETTLED",
  "method": ["UPI", "CARD"],
  "from": "2026-12-01",
  "to": "2026-12-16"
}`,
    output: '201 Created  ·  report_job_id: 8d2f3c10…',
    metadata: ['Tenant scope verified', 'Role: ANALYST', 'Filters persisted in PostgreSQL'],
  },
  {
    title: 'Distributed queueing',
    shortTitle: 'Dispatch',
    detail:
      'The API returns quickly while Redis and BullMQ route the durable report job to an isolated worker pool.',
    icon: Workflow,
    code: `queue.add('generate-report', {
  jobId: '8d2f3c10-7a41-4b9d…',
  tenantId: 'sandbox_tenant_01',
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 1000
  }
})`,
    output: '202 Accepted  ·  queue: report-generation',
    metadata: ['Redis-backed queue', 'BullMQ retry policy', 'Worker pool isolated from API'],
  },
  {
    title: 'Lease-protected execution',
    shortTitle: 'Execute',
    detail:
      'A worker claims a unique UUID lease and renews heartbeats while streaming cursor batches to an attempt-specific RustFS object key.',
    icon: LockKeyhole,
    code: `lease_token = UUID()
claim(job_id, lease_token)

for row in postgres_cursor:
  rustfs.upload_part(
    object_key=f"reports/{job_id}/{lease_token}.csv",
    body=row
  )
  renew_heartbeat(lease_token)`,
    output: 'lease: active  ·  heartbeat: healthy',
    metadata: ['Unique lease token', 'Cursor-sized batches', 'Stale worker writes rejected'],
  },
  {
    title: 'Direct stream download',
    shortTitle: 'Deliver',
    detail:
      'Final row count and object metadata are committed; the API streams the ready CSV directly from object storage.',
    icon: ArrowDownToLine,
    code: `GET /api/reports/8d2f3c10…/download
Authorization: Bearer <access_token>

HTTP/1.1 200 OK
Content-Type: text/csv
Content-Disposition: attachment;
  filename="report-8d2f3c10.csv"
Transfer-Encoding: chunked`,
    output: '42,850 rows  ·  6.4 MB  ·  stream ready',
    metadata: ['Completion metadata committed', 'Object key stays tenant-scoped', 'Chunked response'],
  },
]

export function ArchitectureStepper() {
  const [activeStep, setActiveStep] = useState(0)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const step = steps[activeStep]
  const ActiveIcon = step.icon

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
    event.preventDefault()
    const direction = event.key === 'ArrowRight' ? 1 : -1
    const next = (activeStep + direction + steps.length) % steps.length
    setActiveStep(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <section id="architecture" className="bg-[#09090B] py-20 text-zinc-50 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-blue-300">
            UNDER THE HOOD
          </p>
          <h2 className="mt-3 text-3xl leading-tight font-bold tracking-[-0.035em] text-zinc-50 sm:text-4xl">
            A report job, traced end to end.
          </h2>
          <p className="mt-4 text-base leading-7 text-zinc-400">
            Follow a tenant-scoped request through queue dispatch, lease-protected execution, and a
            streamed download.
          </p>
        </div>

        <div
          className="mt-10 overflow-x-auto pb-2"
          role="tablist"
          aria-label="Report pipeline steps"
        >
          <div className="grid min-w-[640px] grid-cols-4 gap-3">
            {steps.map(({ shortTitle, title, icon: Icon }, index) => {
              const isSelected = index === activeStep
              return (
                <button
                  key={shortTitle}
                  ref={(element) => {
                    tabRefs.current[index] = element
                  }}
                  type="button"
                  role="tab"
                  id={`pipeline-tab-${index}`}
                  aria-controls="pipeline-panel"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveStep(index)}
                  onKeyDown={handleKeyDown}
                  className={`group flex min-h-20 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors duration-200 ${
                    isSelected
                      ? 'border-blue-400/50 bg-blue-400/10'
                      : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                  }`}
                >
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-lg ${
                      isSelected ? 'bg-blue-400/15 text-blue-300' : 'bg-zinc-800 text-zinc-400'
                    }`}
                  >
                    <Icon size={16} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-[9px] text-zinc-500">
                      STEP 0{index + 1}
                    </span>
                    <span className={`mt-1 block text-xs font-semibold ${isSelected ? 'text-white' : 'text-zinc-300'}`}>
                      {title}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div
          id="pipeline-panel"
          role="tabpanel"
          aria-labelledby={`pipeline-tab-${activeStep}`}
          className="mt-5 grid overflow-hidden rounded-2xl border border-zinc-800 bg-[#18181B] lg:grid-cols-[0.85fr_1.15fr]"
        >
          <div className="border-b border-zinc-800 p-6 sm:p-8 lg:border-r lg:border-b-0">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl border border-blue-400/20 bg-blue-400/10 text-blue-300">
                <ActiveIcon size={18} aria-hidden="true" />
              </span>
              <p className="font-mono text-[10px] tracking-wide text-blue-300">
                STEP 0{activeStep + 1} / 04
              </p>
            </div>
            <h3 className="mt-5 text-xl font-semibold tracking-tight text-zinc-50">
              {step.title}
            </h3>
            <p className="mt-3 text-sm leading-6 text-zinc-400">{step.detail}</p>

            <div className="mt-6 space-y-3">
              {step.metadata.map((item) => (
                <p key={item} className="flex items-center gap-2 text-xs text-zinc-300">
                  <Check size={14} className="shrink-0 text-emerald-400" aria-hidden="true" />
                  {item}
                </p>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/60 px-3.5 py-3">
              <span className="font-mono text-[9px] text-zinc-500">TRACE OUTPUT</span>
              <span className="font-mono text-[10px] text-emerald-300">{step.output}</span>
            </div>
          </div>

          <div className="min-w-0 p-4 sm:p-6">
            <div className="overflow-hidden rounded-xl border border-zinc-800 bg-[#09090B]">
              <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-red-400/80" />
                  <span className="size-2 rounded-full bg-amber-300/80" />
                  <span className="size-2 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-[9px] text-zinc-500">
                  {activeStep === 0 ? 'request.json' : activeStep === 2 ? 'worker.lease' : 'pipeline.trace'}
                </span>
              </div>
              <pre className="max-h-[320px] overflow-auto p-4 text-[10px] leading-5 text-zinc-300 sm:p-5 sm:text-xs">
                <code className="font-mono">{step.code}</code>
              </pre>
              <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-3">
                <span className="font-mono text-[9px] text-zinc-500">FINSIGHT REPORT PIPELINE</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] text-emerald-300">
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                  TRACE HEALTHY
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between text-[10px] text-zinc-500">
              <span>Tenant boundaries persist across every step.</span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                {activeStep < steps.length - 1 ? 'NEXT' : 'END-TO-END'} <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
