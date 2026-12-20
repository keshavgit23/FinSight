import {
  ArrowDownToLine,
  ArrowUpRight,
  Check,
  Clock3,
  Database,
  RotateCcw,
  ServerCrash,
  TimerOff,
} from 'lucide-react'

const outcomes = [
  {
    title: 'Zero request timeouts',
    description:
      'API calls return immediately with a tracked job ID while dedicated workers execute heavy SQL reads.',
    icon: Clock3,
  },
  {
    title: 'Constant memory footprint',
    description:
      'Cursor-based PostgreSQL streaming pipes rows into RustFS without buffering full datasets in application memory.',
    icon: Database,
  },
  {
    title: 'Deterministic recovery',
    description:
      'Transient failures use exponential backoff for up to three attempts without corrupting output files.',
    icon: RotateCcw,
  },
]

export function ProblemContrast() {
  return (
    <section id="why-async" className="bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.12em] text-blue-800">
            WHY ASYNC MATTERS
          </p>
          <h2 className="mt-3 text-3xl leading-tight font-bold tracking-[-0.035em] text-slate-900 sm:text-4xl">
            Reports shouldn’t compete with transactions.
          </h2>
          <p className="mt-4 max-w-[65ch] text-base leading-7 text-slate-600">
            Large exports belong on a durable, observable pipeline—not inside a request that was
            designed to return quickly.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          <article className="rounded-xl border border-red-200 bg-red-50/60 p-6 sm:p-7">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-red-800">
              <span className="grid size-8 place-items-center rounded-lg border border-red-200 bg-white">
                <ServerCrash size={16} aria-hidden="true" />
              </span>
              SYNCHRONOUS EXPORT
            </div>
            <h3 className="mt-5 text-lg font-semibold text-slate-900">
              One request does too much.
            </h3>
            <div className="mt-5 space-y-3">
              {[
                ['HTTP thread', 'blocked until export finishes'],
                ['Node.js memory', 'spikes as rows accumulate'],
                ['Large date ranges', 'hit gateway timeouts'],
              ].map(([label, detail]) => (
                <div
                  key={label}
                  className="flex items-start gap-3 rounded-lg border border-red-100 bg-white/80 px-3.5 py-3"
                >
                  <TimerOff size={15} className="mt-0.5 shrink-0 text-red-600" aria-hidden="true" />
                  <p className="text-xs leading-5 text-slate-600">
                    <span className="font-semibold text-slate-800">{label}</span> {detail}
                  </p>
                </div>
              ))}
            </div>
          </article>

          <article className="rounded-xl border border-blue-200 bg-white p-6 sm:p-7">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-blue-900">
              <span className="grid size-8 place-items-center rounded-lg border border-blue-100 bg-blue-50">
                <ArrowUpRight size={16} aria-hidden="true" />
              </span>
              FINSIGHT ASYNC PIPELINE
            </div>
            <h3 className="mt-5 text-lg font-semibold text-slate-900">
              A job is durable from the first response.
            </h3>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {[
                { label: 'API 202 Accepted', icon: Check },
                { label: 'Queue + lease', icon: Clock3 },
                { label: 'Stream to RustFS', icon: Database },
                { label: 'Download on demand', icon: ArrowDownToLine },
              ].map(({ label, icon: Icon }, index) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[10px] font-medium text-slate-700 sm:text-[11px]">
                    <Icon size={13} className="text-blue-800" aria-hidden="true" />
                    {label}
                  </span>
                  {index < 3 && (
                    <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-5 max-w-[58ch] text-sm leading-6 text-slate-600">
              The request creates a scoped report job and returns. Workers stream rows in the
              background while the job remains inspectable and recoverable.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] text-slate-500">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              REQUEST COMPLETES BEFORE THE EXPORT
            </p>
          </article>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {outcomes.map(({ title, description, icon: Icon }, index) => (
            <article
              key={title}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-900">
                  <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  0{index + 1} / 03
                </span>
              </div>
              <h3 className="mt-5 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
