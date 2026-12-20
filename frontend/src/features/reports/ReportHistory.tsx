import { useState } from 'react'
import { Download, RefreshCw } from 'lucide-react'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Loader } from '../../components/ui/Loader'
import type { Merchant, ReportJob } from '../../types/api.types'
import { downloadReportCsv } from './report.service'
import { ApiError } from '../../services/api'

type ReportHistoryProps = {
  reports: ReportJob[]
  merchants: Merchant[]
  loading: boolean
  onRefresh: () => void
}

function formatTimestamp(value?: string): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function formatBytes(value?: number | string | null): string {
  if (value === null || value === undefined || value === '') return '—'
  const bytes = Number(value)
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatCount(value?: number | string | null): string {
  if (value === null || value === undefined || value === '') return '—'
  const count = Number(value)
  if (!Number.isFinite(count)) return '—'
  return count.toLocaleString('en-IN')
}

export function ReportHistory({
  reports,
  merchants,
  loading,
  onRefresh,
}: ReportHistoryProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [downloadError, setDownloadError] = useState<string | null>(null)

  const handleDownload = async (reportId: number | string) => {
    setDownloadingId(String(reportId))
    setDownloadError(null)
    try {
      await downloadReportCsv(reportId)
    } catch (caughtError) {
      setDownloadError(
        caughtError instanceof ApiError
          ? caughtError.data.message || 'Unable to download report'
          : 'Unable to download report',
      )
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <p className="font-mono text-[9px] tracking-[0.12em] text-blue-800">TENANT-SCOPED</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">Report History</h2>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex size-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
          aria-label="Refresh report history"
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {downloadError && (
        <div role="alert" className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700 sm:mx-6">
          {downloadError}
        </div>
      )}

      {loading && reports.length === 0 ? (
        <div className="p-6">
          <Loader label="Loading report history" />
        </div>
      ) : reports.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No reports generated yet for this tenant
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Use the report builder above to create the first export.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead className="border-b border-slate-100 bg-slate-50 font-mono text-[9px] text-slate-500">
              <tr>
                <th className="px-5 py-3 font-medium sm:px-6">REPORT ID / TYPE</th>
                <th className="px-4 py-3 font-medium">MERCHANT / SCOPE</th>
                <th className="px-4 py-3 font-medium">CREATED</th>
                <th className="px-4 py-3 font-medium">STATUS</th>
                <th className="px-4 py-3 font-medium">RECORDS</th>
                <th className="px-4 py-3 font-medium">SIZE</th>
                <th className="px-4 py-3 font-medium sm:pr-6">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reports.map((report) => {
                const merchant = merchants.find(
                  (item) => String(item.id) === String(report.merchant_id),
                )
                const isDownloading = downloadingId === String(report.id)
                return (
                  <tr key={report.id} className="align-top">
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-mono text-[10px] font-semibold tabular-nums text-slate-800">
                        #{String(report.id)} · {report.report_type}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-slate-600">
                      {report.merchant_id ? merchant?.name ?? `Merchant #${report.merchant_id}` : 'All Merchants'}
                      {typeof report.filters === 'object' && report.filters !== null && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {Object.entries(report.filters).slice(0, 3).map(([key, value]) => (
                            <span key={key} className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[8px] text-slate-500">
                              {key}:{String(value)}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 font-mono text-[10px] tabular-nums text-slate-600">
                      {formatTimestamp(report.requested_at)}
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge status={report.status} />
                      {report.status === 'FAILED' && report.error_message && (
                        <p className="mt-2 max-w-[240px] text-[10px] leading-4 text-red-700">
                          {report.error_message}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4 font-mono text-[10px] tabular-nums text-slate-700">
                      {formatCount(report.total_records)}
                    </td>
                    <td className="px-4 py-4 font-mono text-[10px] tabular-nums text-slate-700">
                      {formatBytes(report.file_size_bytes)}
                    </td>
                    <td className="px-4 py-4 sm:pr-6">
                      {report.status === 'COMPLETED' ? (
                        <button
                          type="button"
                          onClick={() => handleDownload(report.id)}
                          disabled={isDownloading}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                        >
                          {isDownloading ? (
                            <span className="size-3 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
                          ) : (
                            <Download size={13} />
                          )}
                          Download
                        </button>
                      ) : report.status === 'FAILED' ? (
                        <span className="font-mono text-[9px] text-red-600">ERROR</span>
                      ) : (
                        <span className="font-mono text-[9px] text-slate-400">WAITING</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </article>
  )
}
