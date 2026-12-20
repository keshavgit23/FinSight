import {
  KeyRound,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  UsersRound,
} from 'lucide-react'

const controls = [
  {
    title: 'JWT access verification',
    detail: 'Every report request is authenticated and tenant-scoped.',
    icon: KeyRound,
  },
  {
    title: 'Refresh token rotation',
    detail: 'Reuse detection revokes compromised sessions.',
    icon: RefreshCw,
  },
  {
    title: 'Role-based access',
    detail: 'ADMIN and ANALYST permissions are enforced server-side.',
    icon: UsersRound,
  },
  {
    title: 'Tenant isolation',
    detail: 'Merchant queries, jobs, and object keys stay isolated.',
    icon: LockKeyhole,
  },
]

export function SecurityStrip() {
  return (
    <section id="security" className="bg-slate-50 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 lg:px-12">
        <div className="overflow-hidden rounded-2xl bg-slate-900 text-white">
          <div className="grid lg:grid-cols-[1fr_0.95fr]">
            <div className="p-6 sm:p-9 lg:p-10">
              <p className="font-mono text-[10px] font-medium tracking-[0.14em] text-blue-300">
                ZERO-TRUST BY DEFAULT
              </p>
              <h2 className="mt-3 text-3xl leading-tight font-bold tracking-[-0.035em] text-white sm:text-4xl">
                Tenant boundaries are part of the pipeline.
              </h2>
              <p className="mt-4 max-w-[60ch] text-sm leading-6 text-slate-300">
                Access tokens are verified on every request. Refresh token rotation detects reuse
                and revokes sessions, while role-based access controls keep report operations
                scoped to the right people and tenant.
              </p>

              <div className="mt-7 grid gap-4 sm:grid-cols-2">
                {controls.map(({ title, detail, icon: Icon }) => (
                  <div key={title} className="flex items-start gap-3">
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-slate-700 bg-slate-800 text-blue-300">
                      <Icon size={15} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-white">{title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-slate-400">{detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 inline-flex items-start gap-2 rounded-lg border border-emerald-800/80 bg-emerald-950/60 px-3.5 py-3 text-emerald-200">
                <ShieldCheck size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                <p className="text-[11px] leading-5">
                  <span className="font-semibold">Public Demo Mode:</span>{' '}
                  <span className="font-mono">
                    Pre-authenticated as sandbox_tenant_01 (ANALYST)
                  </span>
                </p>
              </div>
            </div>

            <div className="border-t border-slate-800 bg-slate-950/40 p-6 sm:p-9 lg:border-t-0 lg:border-l lg:p-10">
              <div className="flex items-center justify-between">
                <p className="font-mono text-[10px] tracking-wide text-slate-400">
                  TENANT-SCOPED RESOURCE BOUNDARIES
                </p>
                <span className="font-mono text-[9px] text-emerald-300">ISOLATED</span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    tenant: 'TENANT A',
                    id: 'sandbox_tenant_01',
                    detail: 'acme_payments_prod',
                    color: 'border-blue-400/30 bg-blue-400/5',
                    badge: 'text-blue-200',
                  },
                  {
                    tenant: 'TENANT B',
                    id: 'tenant_b7f08c2a',
                    detail: 'northstar_finance',
                    color: 'border-violet-400/30 bg-violet-400/5',
                    badge: 'text-violet-200',
                  },
                ].map(({ tenant, id, detail, color, badge }) => (
                  <div key={tenant} className={`rounded-xl border p-4 ${color}`}>
                    <p className={`font-mono text-[9px] font-semibold tracking-wide ${badge}`}>
                      {tenant}
                    </p>
                    <p className="mt-2 break-all font-mono text-[10px] text-slate-200">{id}</p>
                    <p className="mt-1 text-xs text-slate-400">{detail}</p>
                    <div className="mt-4 space-y-2 border-t border-slate-700/70 pt-3">
                      {['Merchant queries', 'Worker jobs', 'RustFS object keys'].map((resource) => (
                        <p key={resource} className="flex items-center gap-2 text-[10px] text-slate-300">
                          <LockKeyhole size={11} className="text-emerald-300" aria-hidden="true" />
                          {resource}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2.5 text-[10px] text-slate-400">
                <LockKeyhole size={13} className="text-emerald-300" aria-hidden="true" />
                No cross-tenant query, job, or object access
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
