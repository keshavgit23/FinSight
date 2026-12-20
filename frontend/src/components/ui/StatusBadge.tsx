import type { ReportStatus } from '../../types/api.types'

const styles: Record<ReportStatus, string> = {
  COMPLETED: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  PROCESSING: 'border-blue-200 bg-blue-50 text-blue-700',
  QUEUED: 'border-slate-300 bg-slate-100 text-slate-700',
  FAILED: 'border-red-200 bg-red-50 text-red-700',
  CANCELLED: 'border-amber-200 bg-amber-50 text-amber-700',
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[10px] font-medium tracking-wide ${styles[status]}`}
    >
      {(status === 'PROCESSING' || status === 'QUEUED') && (
        <span className={`size-1.5 rounded-full ${status === 'PROCESSING' ? 'animate-pulse bg-blue-600' : 'bg-slate-500'}`} />
      )}
      {status}
    </span>
  )
}
