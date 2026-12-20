import { useMemo, useState } from 'react'
import {
  Archive,
  ArrowUpRight,
  Check,
  CircleX,
  Clock3,
  Database,
  Download,
  FileClock,
  FilePlus2,
  Filter,
  ListChecks,
  ShieldCheck,
  X,
} from 'lucide-react'

type FilterKey = 'merchant' | 'status' | 'method' | 'date'

const filterOptions: Array<{ key: FilterKey; label: string; clause: string; factor: number }> = [
  { key: 'merchant', label: 'Merchant', clause: "merchant_id = 'mrc_7f12'", factor: 0.62 },
  { key: 'status', label: 'Status: SETTLED', clause: "status = 'SETTLED'", factor: 0.72 },
  { key: 'method', label: 'Method: UPI / Card', clause: "payment_method IN ('UPI', 'CARD')", factor: 0.84 },
  { key: 'date', label: 'Date Range', clause: "created_at >= '2026-12-01' AND created_at < '2026-12-17'", factor: 0.5 },
]

const lifecycleStates = [
  { state: 'QUEUED', color: 'bg-slate-200 text-slate-700', icon: Clock3 },
  { state: 'PROCESSING', color: 'bg-blue-100 text-blue-700', icon: FileClock },
  { state: 'COMPLETED', color: 'bg-emerald-100 text-emerald-700', icon: Check },
  { state: 'FAILED', color: 'bg-red-100 text-red-700', icon: CircleX },
  { state: 'CANCELLED', color: 'bg-amber-100 text-amber-700', icon: X },
]

const endpoints = [
  { method: 'GET', path: '/reports/catalog', icon: ListChecks },
  { method: 'POST', path: '/reports', icon: FilePlus2 },
  { method: 'GET', path: '/reports/history', icon: FileClock },
  { method: 'GET', path: '/reports/:id', icon: ShieldCheck },
  { method: 'GET', path: '/reports/:id/download', icon: Download },
]

export function FeaturesBento() {
  const [activeFilters, setActiveFilters] = useState<Set<FilterKey>>(
    () => new Set(['merchant', 'status', 'method', 'date']),
  )

  const selectedOptions = useMemo(
    () => filterOptions.filter(({ key }) => activeFilters.has(key)),
    [activeFilters],
  )
  const rowEstimate = Math.max(
    1380,
    Math.round(42850 * selectedOptions.reduce((estimate, option) => estimate * option.factor, 1)),
  )
  const whereClauses = selectedOptions.map(({ clause }) => `  AND ${clause}`)

  const toggleFilter = (key: FilterKey) => {
    setActiveFilters((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  return (
    <section id="capabilities" className="bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-blue-800">
              BUILT FOR FINANCIAL DATA
            </p>
            <h2 className="mt-3 text-3xl leading-tight font-bold tracking-[-0.035em] text-slate-900 sm:text-4xl">
              Precision at every layer.
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              Slice the ledger, observe every worker state, and keep large report files away from
              your transactional database.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 font-mono text-[10px] text-slate-600 sm:self-auto">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            SANDBOX TENANT · ANALYST
          </span>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-12">
          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 lg:col-span-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-wide text-blue-800">01 / QUERY ENGINE</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">Precision ledger slicing</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Toggle filters to preview the validated query and estimated result size.
                </p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-900">
                <Filter size={17} aria-hidden="true" />
              </span>
            </div>

            <div className="mt-5 flex flex-wrap gap-2" aria-label="Transaction report filters">
              {filterOptions.map(({ key, label }) => {
                const isActive = activeFilters.has(key)
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleFilter(key)}
                    className={`rounded-full border px-3 py-1.5 font-mono text-[10px] transition-colors duration-200 ${
                      isActive
                        ? 'border-blue-200 bg-blue-50 text-blue-900'
                        : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
                <span className="font-mono text-[9px] text-slate-400">QUERY PREVIEW · TENANT-SCOPED</span>
                <span className="font-mono text-[9px] text-emerald-400">VALIDATED</span>
              </div>
              <pre className="overflow-x-auto p-4 text-[10px] leading-5 text-slate-300 sm:text-xs">
                <code className="font-mono">
                  {`SELECT transaction_id, merchant_id, status,
       payment_method, amount, created_at
FROM transactions
WHERE tenant_id = :tenant_id${whereClauses.length ? `\n${whereClauses.join('\n')}` : ''}
ORDER BY created_at DESC
-- estimated rows: ${rowEstimate.toLocaleString('en-US')}`}
                </code>
              </pre>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <p className="font-mono text-[10px] text-slate-500">
                EST. MATCHING ROWS <span className="ml-1 font-semibold tabular-nums text-slate-900">{rowEstimate.toLocaleString('en-US')}</span>
              </p>
              <p className="font-mono text-[9px] text-slate-400">SAMPLE PREVIEW</p>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 lg:col-span-5 lg:row-span-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] tracking-wide text-blue-800">02 / JOB CONTROL</p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">Fault-tolerant worker lifecycle</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Lease ownership and heartbeat renewal prevent stale workers from publishing output.
                </p>
              </div>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700">
                <Archive size={17} aria-hidden="true" />
              </span>
            </div>

            <div className="mt-6 space-y-2.5">
              {lifecycleStates.map(({ state, color, icon: Icon }) => {
                const active = state === 'PROCESSING'
                return (
                  <div
                    key={state}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 ${
                      active ? 'border-blue-200 bg-blue-50/70' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className={`grid size-7 place-items-center rounded-lg ${color}`}>
                        <Icon size={14} aria-hidden="true" />
                      </span>
                      <span className={`font-mono text-[10px] font-medium ${active ? 'text-blue-800' : 'text-slate-700'}`}>
                        {state}
                      </span>
                    </span>
                    {active ? (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[9px] text-emerald-700">
                        <span className="size-1.5 animate-pulse rounded-full bg-emerald-600" />
                        HEARTBEAT OK
                      </span>
                    ) : (
                      <span className="font-mono text-[9px] text-slate-400">
                        {state === 'COMPLETED' ? 'OUTPUT COMMITTED' : state === 'QUEUED' ? 'WAITING' : 'TERMINAL'}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>

            <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4">
              <p className="font-mono text-[9px] tracking-wide text-slate-500">ACTIVE LEASE OWNER</p>
              <p className="mt-2 break-all font-mono text-[10px] leading-5 text-blue-300">
                8d2f3c10-7a41-4b9d-a1e6-2c5f9b083e74
              </p>
              <p className="mt-2 flex items-center gap-2 text-[10px] text-slate-400">
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                Lease renewed every heartbeat interval
              </p>
            </div>
          </article>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] tracking-wide text-blue-800">03 / STORAGE</p>
                <span className="grid size-8 place-items-center rounded-lg bg-blue-50 text-blue-900">
                  <Database size={16} aria-hidden="true" />
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900">Storage separated from compute</h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Attempt-scoped RustFS objects keep PostgreSQL metadata fast and lean.
              </p>
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
                <p className="font-mono text-[9px] text-slate-500">S3 OBJECT KEY</p>
                <p className="mt-1 break-all font-mono text-[9px] text-slate-700">
                  tenants/acme/reports/8d2f…/attempt-01.csv
                </p>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-emerald-700">
                <Check size={12} aria-hidden="true" /> CSV streamed in bounded chunks
              </p>
            </article>

            <article id="api-reference" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] tracking-wide text-blue-800">04 / API SURFACE</p>
                <ArrowUpRight size={16} className="text-slate-400" aria-hidden="true" />
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900">Report management APIs</h3>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                Catalog, create, history, detail, and streamed download.
              </p>
              <ul className="mt-3 space-y-1.5">
                {endpoints.map(({ method, path, icon: Icon }) => (
                  <li key={path} className="flex min-w-0 items-center gap-2 font-mono text-[9px]">
                    <Icon size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
                    <span className={`w-8 shrink-0 ${method === 'POST' ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {method}
                    </span>
                    <span className="truncate text-slate-600">{path}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-500">
                <ShieldCheck size={12} className="text-blue-800" aria-hidden="true" />
                Strict filter validation on every request
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
