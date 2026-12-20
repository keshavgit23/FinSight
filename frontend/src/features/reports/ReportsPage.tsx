import { useCallback, useEffect, useState } from 'react'
import { DashboardLayout } from '../../components/layout/DashboardLayout'
import { useTenant } from '../../context/useTenant'
import { useReportPolling } from '../../hooks/useReportPolling'
import { getMerchants } from '../merchants/merchant.service'
import { ReportForm } from './ReportForm'
import { ReportHistory } from './ReportHistory'
import { getReports } from './report.service'
import type { Merchant, ReportJob } from '../../types/api.types'
import { ApiError } from '../../services/api'

function ReportsPageContent() {
  const { activeTenant } = useTenant()
  const [reports, setReports] = useState<ReportJob[]>([])
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshReports = useCallback(async () => {
    if (!activeTenant) return
    try {
      const reportData = await getReports()
      setReports(reportData)
      setError(null)
    } catch (caughtError) {
      setError(
        caughtError instanceof ApiError
          ? caughtError.data.message || 'Unable to refresh report history'
          : 'Unable to refresh report history',
      )
    }
  }, [activeTenant])

  useReportPolling(reports, () => {
    void refreshReports()
  })

  useEffect(() => {
    let cancelled = false

    Promise.all([getReports(), getMerchants()])
      .then(([reportData, merchantData]) => {
        if (cancelled) return
        setReports(reportData)
        setMerchants(merchantData)
      })
      .catch((caughtError: unknown) => {
        if (cancelled) return
        setError(
          caughtError instanceof ApiError
            ? caughtError.data.message || 'Unable to load dashboard data'
            : 'Unable to load dashboard data',
        )
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [activeTenant?.tenant_id])

  const handleCreated = (report: ReportJob) => {
    setReports((current) => [report, ...current.filter((item) => String(item.id) !== String(report.id))])
  }

  return (
    <DashboardLayout>
      {error && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}
      <div className="space-y-6">
        <ReportForm onCreated={handleCreated} />
        <ReportHistory
          reports={reports}
          merchants={merchants}
          loading={loading}
          onRefresh={() => void refreshReports()}
        />
      </div>
    </DashboardLayout>
  )
}

export function ReportsPage() {
  const { activeTenant } = useTenant()
  return (
    <ReportsPageContent key={String(activeTenant?.tenant_id ?? 'no-tenant')} />
  )
}
