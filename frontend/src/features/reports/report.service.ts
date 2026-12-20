import { ApiError, apiRequest, apiUrl, clearStoredSession } from '../../services/api'
import type {
  ReportCatalogItem,
  ReportFilters,
  ReportJob,
} from '../../types/api.types'

type SuccessResponse<T> = {
  success: boolean
  data: T
  message?: string
}

export async function getCatalog(): Promise<ReportCatalogItem[]> {
  const response = await apiRequest<SuccessResponse<ReportCatalogItem[]>>(
    '/api/reports/catalog',
    {},
    true,
  )
  return response.data
}

export async function getReports(): Promise<ReportJob[]> {
  const response = await apiRequest<SuccessResponse<ReportJob[]>>(
    '/api/reports',
    {},
    true,
  )
  return response.data
}

export async function getReport(reportId: number | string): Promise<ReportJob> {
  const response = await apiRequest<SuccessResponse<ReportJob>>(
    `/api/reports/${reportId}`,
    {},
    true,
  )
  return response.data
}

export async function createReport(filters: ReportFilters): Promise<ReportJob> {
  const response = await apiRequest<SuccessResponse<ReportJob>>(
    '/api/reports',
    {
      method: 'POST',
      body: JSON.stringify({
        reportType: 'TRANSACTIONS',
        format: 'CSV',
        filters,
      }),
    },
    true,
  )
  console.log("Create Report: ", response.data);
  return response.data
}

function filenameFromDisposition(header: string | null, reportId: number | string): string {
  if (!header) return `finsight-transactions-${reportId}.csv`
  const utfMatch = header.match(/filename\*=UTF-8''([^;]+)/i)
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1])
    } catch {
      return `finsight-transactions-${reportId}.csv`
    }
  }
  const match = header.match(/filename="?([^";]+)"?/i)
  return match?.[1] ?? `finsight-transactions-${reportId}.csv`
}

export async function downloadReportCsv(reportId: number | string): Promise<void> {
  const accessToken = sessionStorage.getItem('finsight.accessToken')
  const tenantId = sessionStorage.getItem('finsight.activeTenantId')
  const response = await fetch(apiUrl(`/api/reports/${reportId}/download`), {
    headers: {
      Authorization: `Bearer ${accessToken ?? ''}`,
      'X-Tenant-Id': tenantId ?? '',
    },
  })

  if (response.status === 401) {
    clearStoredSession()
    window.location.replace('/login')
  }

  if (!response.ok) {
    const contentType = response.headers.get('content-type')
    let data: unknown = null
    if (contentType?.includes('application/json')) {
      data = await response.json().catch(() => null)
    }
    const errorData =
      typeof data === 'object' && data !== null
        ? (data as { message?: string; errors?: string[] })
        : { message: response.statusText }
    throw new ApiError(response.status, errorData)
  }

  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = objectUrl
  anchor.download = filenameFromDisposition(
    response.headers.get('content-disposition'),
    reportId,
  )
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}
