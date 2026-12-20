import { useEffect, useState } from 'react'
import { FilePlus2 } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { Loader } from '../../components/ui/Loader'
import { useTenant } from '../../context/useTenant'
import { getMerchants } from '../merchants/merchant.service'
import { createReport, getCatalog } from './report.service'
import { ReportFilters, type ReportFilterValues } from './ReportFilters'
import type {
  Merchant,
  ReportCatalogItem,
  ReportFilters as ReportFiltersPayload,
  ReportJob,
} from '../../types/api.types'
import { ApiError } from '../../services/api'

const emptyFilters: ReportFilterValues = {
  merchantId: '',
  status: 'ALL',
  paymentMethod: 'ALL',
  from: '',
  to: '',
}

type ReportFormProps = {
  onCreated: (report: ReportJob) => void
}

export function ReportForm({ onCreated }: ReportFormProps) {
  const { activeTenant } = useTenant()
  const [catalog, setCatalog] = useState<ReportCatalogItem[]>([])
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [filters, setFilters] = useState<ReportFilterValues>(emptyFilters)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    Promise.all([getCatalog(), getMerchants()])
      .then(([catalogData, merchantData]) => {
        if (cancelled) return
        setCatalog(catalogData)
        setMerchants(merchantData)
      })
      .catch((caughtError: unknown) => {
        if (cancelled) return
        setError(
          caughtError instanceof ApiError
            ? caughtError.data.message || 'Unable to load report configuration'
            : 'Unable to load report configuration',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [activeTenant?.tenant_id])

  const handleSubmit = async () => {
    setError(null)
    setSuccess(null)

    if (filters.from && filters.to && filters.from > filters.to) {
      setError('The From date must be earlier than or equal to the To date.')
      return
    }

    const payload: ReportFiltersPayload = {}
    if (filters.merchantId) payload.merchantId = filters.merchantId
    if (filters.status !== 'ALL') payload.status = filters.status
    if (filters.paymentMethod !== 'ALL') payload.paymentMethod = filters.paymentMethod
    if (filters.from) payload.from = filters.from
    if (filters.to) payload.to = filters.to

    setSubmitting(true)
    try {
      const report = await createReport(payload)
      setSuccess(`Report #${report.id} was queued successfully.`)
      onCreated(report)
    } catch (caughtError) {
      setError(
        caughtError instanceof ApiError
          ? caughtError.data.message || 'Unable to create report'
          : 'Unable to create report',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const defaultCatalog = catalog[0]

  return (
    <article className="rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <p className="font-mono text-[9px] tracking-[0.12em] text-blue-800">REPORT BUILDER</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">Generate transaction CSV</h2>
        </div>
        <span className="grid size-9 place-items-center rounded-lg bg-blue-50 text-blue-900">
          <FilePlus2 size={17} />
        </span>
      </div>

      {loading ? (
        <div className="p-6">
          <Loader label="Loading catalogue and tenant merchants" />
        </div>
      ) : (
        <div className="p-5 sm:p-6">
          <div className="mb-4">
            <label className="block max-w-sm">
              <span className="mb-1.5 block text-xs font-semibold text-slate-700">Report Catalogue</span>
              <Select value={defaultCatalog?.type ?? 'TRANSACTIONS'} disabled>
                <option value="TRANSACTIONS">
                  {defaultCatalog?.name ?? 'Transaction Report'} · {defaultCatalog?.format[0] ?? 'CSV'}
                </option>
              </Select>
            </label>
          </div>

          <ReportFilters
            value={filters}
            merchants={merchants}
            onChange={setFilters}
          />

          {error && (
            <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-xs text-red-700">
              {error}
            </div>
          )}
          {success && (
            <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-700">
              {success}
            </div>
          )}

          <div className="mt-5 flex justify-end">
            <Button type="button" onClick={handleSubmit} isLoading={submitting}>
              Generate Report
            </Button>
          </div>
        </div>
      )}
    </article>
  )
}
