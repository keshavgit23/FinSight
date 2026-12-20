import {
  Database,
  LockKeyhole,
  ServerCog,
} from 'lucide-react'

const guarantees = [
  {
    name: 'PostgreSQL Cursor Streaming',
    note: 'Zero memory spikes',
    icon: Database,
  },
  {
    name: 'Redis + BullMQ Workers',
    note: '3× exponential backoff',
    icon: ServerCog,
  },
  {
    name: 'RustFS Object Storage',
    note: 'S3-compatible streaming',
    icon: LockKeyhole,
  },
  {
    name: 'UUID Lease Workers',
    note: 'Heartbeat-protected ownership',
    icon: LockKeyhole,
  },
]

export function TechTrustStrip() {
  return (
    <section
      aria-label="Technical guarantees"
      className="border-y border-slate-200 bg-white py-6"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-6 sm:grid-cols-2 lg:grid-cols-4 lg:px-12">
        {guarantees.map(({ name, note, icon: Icon }) => (
          <div key={name} className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600">
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div>
              <p className="text-[12px] font-semibold text-slate-800">{name}</p>
              <p className="mt-0.5 text-[11px] text-slate-500">{note}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
