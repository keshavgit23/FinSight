import { createContext } from 'react'
import type { TenantMembership } from '../types/api.types'

export type TenantContextValue = {
  activeTenant: TenantMembership | null
  setActiveTenant: (tenantId: number | string) => void
  tenantRole: TenantMembership['role'] | null
}

export const TenantContext = createContext<TenantContextValue | null>(null)
