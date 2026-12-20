import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from './useAuth'
import { TenantContext, type TenantContextValue } from './tenantContext'

export function TenantProvider({ children }: { children: ReactNode }) {
  const { memberships } = useAuth()
  const [selectedTenantId, setSelectedTenantId] = useState<string | null>(
    () => sessionStorage.getItem('finsight.activeTenantId'),
  )

  const derivedActiveTenant =
    memberships.find(
      (membership) => String(membership.tenant_id) === selectedTenantId,
    ) ??
    memberships[0] ??
    null

  const setActiveTenant = useCallback(
    (tenantId: number | string) => {
      const membership = memberships.find(
        (item) => String(item.tenant_id) === String(tenantId),
      )
      if (!membership) return
      sessionStorage.setItem('finsight.activeTenantId', String(membership.tenant_id))
      setSelectedTenantId(String(membership.tenant_id))
    },
    [memberships],
  )

  const value = useMemo<TenantContextValue>(
    () => ({
      activeTenant: derivedActiveTenant,
      setActiveTenant,
      tenantRole: derivedActiveTenant?.role ?? null,
    }),
    [derivedActiveTenant, setActiveTenant],
  )

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>
}
