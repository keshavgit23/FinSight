import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, FileDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function SandboxPage() {
  const navigate = useNavigate()

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8 font-sans text-slate-900 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-lg bg-blue-900 text-sm font-bold text-white">
              F
            </span>
            <div>
              <p className="text-sm font-semibold">FinSight Reporting Sandbox</p>
              <p className="font-mono text-[10px] text-slate-500">
                TENANT: SANDBOX_TENANT_01 · ANALYST
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Back to product
          </button>
        </div>

        <section className="mt-10">
          <p className="font-mono text-[10px] tracking-wide text-blue-800">PUBLIC DEMO WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Reporting jobs
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
            You’re in the pre-authenticated demo tenant. Explore the simulated report lifecycle
            without a login gate.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Jobs this period', value: '128', icon: Clock3 },
              { label: 'Rows exported', value: '2.4M', icon: FileDown },
              { label: 'Successful exports', value: '99.8%', icon: CheckCircle2 },
            ].map(({ label, value, icon: Icon }) => (
              <article key={label} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">{label}</p>
                  <Icon size={16} className="text-slate-400" aria-hidden="true" />
                </div>
                <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {value}
                </p>
              </article>
            ))}
          </div>

          <article className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">Recent reports</h2>
                <p className="mt-1 text-xs text-slate-500">A sample view of tenant-scoped jobs</p>
              </div>
              <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 font-mono text-[9px] text-emerald-700">
                DEMO MODE
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="bg-slate-50 font-mono text-[9px] text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">REPORT JOB</th>
                    <th className="px-5 py-3 font-medium">STATUS</th>
                    <th className="px-5 py-3 font-medium">ROWS</th>
                    <th className="px-5 py-3 font-medium">CREATED</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="px-5 py-4 font-mono text-slate-700">8d2f3c10…</td>
                    <td className="px-5 py-4">
                      <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 font-mono text-[9px] text-emerald-700">
                        COMPLETED
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono tabular-nums text-slate-700">42,850</td>
                    <td className="px-5 py-4 text-slate-500">Just now</td>
                  </tr>
                  <tr>
                    <td className="px-5 py-4 font-mono text-slate-700">4a7b910e…</td>
                    <td className="px-5 py-4">
                      <span className="rounded border border-blue-200 bg-blue-50 px-2 py-1 font-mono text-[9px] text-blue-700">
                        PROCESSING
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono tabular-nums text-slate-700">—</td>
                    <td className="px-5 py-4 text-slate-500">2 min ago</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
              <p className="text-[10px] leading-5 text-slate-500">
                To watch an export transition from QUEUED to COMPLETED, return to the landing page’s
                live job simulator.
              </p>
              <a
                href="/"
                onClick={(event) => {
                  event.preventDefault()
                  navigate('/')
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:text-blue-700"
              >
                Open job simulator <ArrowRight size={13} aria-hidden="true" />
              </a>
            </div>
          </article>
        </section>
      </div>
    </main>
  )
}
