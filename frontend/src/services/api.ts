const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:5000'

export type ApiErrorShape = {
  success?: boolean
  message?: string
  errors?: string[]
}

export class ApiError extends Error {
  status: number
  data: ApiErrorShape

  constructor(status: number, data: ApiErrorShape) {
    super(data.message || `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function getStoredAccessToken(): string | null {
  return sessionStorage.getItem('finsight.accessToken')
}

export function getStoredTenantId(): string | null {
  return sessionStorage.getItem('finsight.activeTenantId')
}

export function clearStoredSession(): void {
  sessionStorage.removeItem('finsight.accessToken')
  sessionStorage.removeItem('finsight.user')
  sessionStorage.removeItem('finsight.memberships')
  sessionStorage.removeItem('finsight.activeTenantId')
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  requireTenant = false,
): Promise<T> {
  const accessToken = getStoredAccessToken()
  const tenantId = getStoredTenantId()
  const headers = new Headers(options.headers)

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  if (requireTenant && tenantId) {
    headers.set('X-Tenant-Id', tenantId)
  }

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    clearStoredSession()
    if (window.location.pathname !== '/login') {
      window.location.replace('/login')
    }
  }

  const contentType = response.headers.get('content-type')
  let data: unknown = null

  if (contentType?.includes('application/json')) {
    data = await response.json().catch(() => null)
  }

  if (!response.ok) {
    const errorData =
      typeof data === 'object' && data !== null
        ? (data as ApiErrorShape)
        : { message: response.statusText }
    throw new ApiError(response.status, errorData)
  }

  return data as T
}

export function apiUrl(path: string): string {
  return `${API_BASE_URL}${path}`
}
