import {
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { login as loginRequest } from '../features/auth/auth.service'
import type { LoginCredentials } from '../features/auth/auth.service'
import type { TenantMembership, User } from '../types/api.types'
import { clearStoredSession } from '../services/api'
import { AuthContext, type AuthContextValue } from './authContext'

function readJsonSession<T>(key: string): T | null {
  const value = sessionStorage.getItem(key)
  if (!value) return null
  try {
    return JSON.parse(value) as T
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(
    () => sessionStorage.getItem('finsight.accessToken'),
  )
  const [user, setUser] = useState<User | null>(
    () => readJsonSession<User>('finsight.user'),
  )
  const [memberships, setMemberships] = useState<TenantMembership[]>(
    () => readJsonSession<TenantMembership[]>('finsight.memberships') ?? [],
  )

  const login = useCallback(async (credentials: LoginCredentials) => {
    const session = await loginRequest(credentials)
    sessionStorage.setItem('finsight.accessToken', session.accessToken)
    sessionStorage.setItem('finsight.user', JSON.stringify(session.user))
    sessionStorage.setItem('finsight.memberships', JSON.stringify(session.memberships))
    setAccessToken(session.accessToken)
    setUser(session.user)
    setMemberships(session.memberships)

    const firstMembership = session.memberships[0]
    if (firstMembership) {
      sessionStorage.setItem(
        'finsight.activeTenantId',
        String(firstMembership.tenant_id),
      )
    }
  }, [])

  const logout = useCallback(() => {
    clearStoredSession()
    setAccessToken(null)
    setUser(null)
    setMemberships([])
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      memberships,
      accessToken,
      isAuthenticated: Boolean(accessToken && user),
      login,
      logout,
    }),
    [accessToken, login, logout, memberships, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
