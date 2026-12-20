export type User = {
  id: number | string
  email: string
}

export type TenantMembership = {
  tenant_id: number | string
  tenant_name: string
  role: 'ADMIN' | 'ANALYST' | 'VIEWER'
}

export type LoginResponse = {
  user: User
  memberships: TenantMembership[]
  accessToken: string
  refreshToken?: string
  refreshTokenExpiresAt?: string
  tokenType: 'Bearer'
}

export type Merchant = {
  id: number | string
  name: string
}

export type ReportStatus =
  | 'QUEUED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'

export type ReportType = 'TRANSACTIONS'
export type ReportFormat = 'CSV'
export type TransactionStatus =
  | 'ALL'
  | 'INITIATED'
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED'

export type PaymentMethod =
  | 'ALL'
  | 'UPI'
  | 'CARD'
  | 'NET_BANKING'
  | 'WALLET'
  | 'BANK_TRANSFER'

export type ReportFilters = {
  merchantId?: number | string
  status?: Exclude<TransactionStatus, 'ALL'>
  paymentMethod?: Exclude<PaymentMethod, 'ALL'>
  from?: string
  to?: string
}

export type ReportCatalogItem = {
  type: ReportType
  name: string
  description: string
  format: ReportFormat[]
  filters: string[]
}

export type ReportJob = {
  id: number | string
  tenant_id?: number | string
  merchant_id?: number | string | null
  report_type: ReportType
  format: ReportFormat
  status: ReportStatus
  filters?: Record<string, unknown>
  file_key?: string | null
  file_size_bytes?: number | string | null
  total_records?: number | string | null
  error_message?: string | null
  requested_at?: string
  started_at?: string | null
  completed_at?: string | null
}
