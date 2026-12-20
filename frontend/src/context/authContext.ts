import { createContext } from 'react'
import type { TenantMembership, User } from '../types/api.types'
import type { LoginCredentials } from '../features/auth/auth.service'

export type AuthContextValue = {
  user: User | null
  memberships: TenantMembership[]
  accessToken: string | null
  isAuthenticated: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
