import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowRight,
  Clock3,
  Database,
  Download,
  FileCheck2,
  Play,
  RotateCcw,
  ShieldCheck,
  Workflow,
} from 'lucide-react'
import type { LaunchSandboxHandler } from './types'

type JobState = 'QUEUED' | 'PROCESSING' | 'COMPLETED'

type HeroSectionProps = {
  onLaunchSandbox: LaunchSandboxHandler
}

const jobUuid = '8d2f3c10-7a41-4b9d-a1e6-2c5f9b083e74'

function downloadSampleCsv() {
  const contents = [
    'transaction_id,merchant,status,method,amount,currency,created_at',
    'txn_01J8K4,Northstar Market,SETTLED,UPI,2450.00,INR,2026-12-16T10:42:11Z',
    'txn_01J8M2,Harbor Goods,SETTLED,CARD,819.50,INR,2026-12-16T10:42:13Z',
    'txn_01J8P7,Northstar Market,SETTLED,CARD,1299.00,INR,2026-12-16T10:42:15Z',
  ].join('\n')
  const url = URL.createObjectURL(new Blob([contents], { type: 'text/csv;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = 'finsight-report-sample.csv'
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function StatusBadge({ state }: { state: JobState }) {
  const styles: Record<JobState, string> = {
    QUEUED: 'border-slate-300 bg-slate-100 text-slate-700',
    PROCESSING: 'border-blue-200 bg-blue-50 text-blue-700',
    COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] font-medium tracking-wide ${styles[state]}`}
      aria-label={`Job state: ${state}`}
      aria-live="polite"
      aria-atomic="true"
    >
      <span
        className={`size-1.5 rounded-full ${
          state === 'PROCESSING'
            ? 'animate-pulse bg-blue-600'
            : state === 'COMPLETED'
              ? 'bg-emerald-600'
              : 'bg-slate-500'
        }`}
      />
      {state}
    </span>
  )
}

export function HeroSection({ onLaunchSandbox }: HeroSectionProps) {
  const [jobState, setJobState] = useState<JobState>('QUEUED')
  const [progress, setProgress] = useState(0)
  const startTimer = useRef<number | undefined>(undefined)
  const progressTimer = useRef<number | undefined>(undefined)

  const simulateExport = useCallback(() => {
    window.clearTimeout(startTimer.current)
    window.clearInterval(progressTimer.current)
    setJobState('QUEUED')
    setProgress(0)

    startTimer.current = window.setTimeout(() => {
      setJobState('PROCESSING')
      let nextProgress = 0
      progressTimer.current = window.setInterval(() => {
        nextProgress = Math.min(nextProgress + 4, 100)
        setProgress(nextProgress)
        if (nextProgress === 100) {
          window.clearInterval(progressTimer.current)
          setJobState('COMPLETED')
        }
      }, 110)
    }, 650)
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      simulateExport()
    }, 1000)
    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(startTimer.current)
      window.clearInterval(progressTimer.current)
    }
  }, [simulateExport])

  const isComplete = jobState === 'COMPLETED'
  const isProcessing = jobState === 'PROCESSING'

  return (
    <section id="top" className="overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:px-12 lg:py-24">
        <div className="max-w-[620px]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/70 px-3 py-1.5 text-[10px] font-semibold tracking-[0.12em] text-blue-900 sm:text-[11px]">
            <span className="size-1.5 rounded-full bg-blue-700" />
            MULTI-TENANT FINANCIAL REPORTING ENGINE
          </div>
          <h1 className="max-w-[650px] text-[clamp(2.75rem,5vw,3.5rem)] leading-[1.08] font-bold tracking-[-0.045em] text-slate-900">
            High-volume transaction reporting without database bottlenecks.
          </h1>
          <p className="mt-6 max-w-[65ch] text-base leading-7 text-slate-600">
            Stream millions of payment records into audit-ready CSV exports asynchronously—backed
            by tenant-isolated access, lease-locked background workers, and object storage.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onLaunchSandbox}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Launch Live Reporting Sandbox <ArrowRight size={16} aria-hidden="true" />
            </button>
            <a
              href="#architecture"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50"
            >
              Inspect System Architecture <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-emerald-700" aria-hidden="true" />
              No signup or credentials
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Workflow size={14} className="text-emerald-700" aria-hidden="true" />
              Real-time job tracking
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
          <div className="absolute -inset-8 rounded-[2rem] bg-blue-100/50 blur-3xl" aria-hidden="true" />
          <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">Report job</p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">JOB-{jobUuid.slice(0, 8)}</p>
              </div>
              <StatusBadge state={jobState} />
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600">
                    <Database size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-500">Tenant</p>
                    <p className="truncate font-mono text-xs font-medium text-slate-800">
                      acme_payments_prod
                    </p>
                  </div>
                  <span className="ml-auto rounded border border-slate-200 bg-white px-2 py-1 font-mono text-[9px] text-slate-500">
                    ANALYST
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700">
                    {isComplete ? 'Export ready to stream' : isProcessing ? 'Streaming transactions' : 'Waiting for worker'}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500">{progress}%</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label="Report export progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progress}
                >
                  <div
                    className="h-full rounded-full bg-blue-700 transition-[width] duration-200 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                    <Clock3 size={13} aria-hidden="true" /> WORKER LEASE
                  </div>
                  <p className={`mt-2 font-mono text-xs ${isProcessing || isComplete ? 'text-blue-700' : 'text-slate-400'}`}>
                    {isProcessing || isComplete ? 'ACTIVE' : 'PENDING'}
                  </p>
                  {(isProcessing || isComplete) && (
                    <p className="mt-1 flex items-center gap-1.5 text-[10px] text-emerald-700">
                      <span className="size-1.5 animate-pulse rounded-full bg-emerald-600" />
                      Heartbeat OK
                    </p>
                  )}
                </div>
                <div className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                    <FileCheck2 size={13} aria-hidden="true" /> OUTPUT
                  </div>
                  <p className="mt-2 font-mono text-xs tabular-nums text-slate-800">
                    {isComplete ? '42,850 rows' : 'CSV / streaming'}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-slate-500">
                    {isComplete ? '6.4 MB · ready' : 'RustFS object'}
                  </p>
                </div>
              </div>

              <div className="rounded-lg bg-slate-950 px-3.5 py-3 text-[10px] leading-5 text-slate-300">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="font-mono text-slate-500">LEASE TOKEN</span>
                  <span className="font-mono text-emerald-400">
                    {isProcessing || isComplete ? 'UUID LOCKED' : 'AWAITING CLAIM'}
                  </span>
                </div>
                <p className="break-all font-mono text-[9px] text-slate-400">{jobUuid}</p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={simulateExport}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  {isComplete ? <RotateCcw size={14} /> : <Play size={14} />}
                  {isComplete ? 'Simulate Again' : 'Simulate Export'}
                </button>
                {isComplete && (
                  <button
                    type="button"
                    onClick={downloadSampleCsv}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <Download size={14} /> Download sample
                  </button>
                )}
              </div>
              <p className="text-center font-mono text-[9px] text-slate-400" aria-live="polite">
                SANDBOX TENANT: ACME_PAYMENTS_PROD · ANALYST
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
