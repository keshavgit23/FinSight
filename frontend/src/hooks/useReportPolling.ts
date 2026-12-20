import { useEffect } from 'react'
import type { ReportJob } from '../types/api.types'

export function useReportPolling(
  reports: ReportJob[],
  poll: () => void,
  intervalMs = 3000,
): void {
  useEffect(() => {
    const hasActiveJob = reports.some(
      (report) => report.status === 'QUEUED' || report.status === 'PROCESSING',
    )
    if (!hasActiveJob) return

    const intervalId = window.setInterval(poll, intervalMs)
    return () => window.clearInterval(intervalId)
  }, [intervalMs, poll, reports])
}
