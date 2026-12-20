import { apiRequest } from '../../services/api'
import type { LoginResponse } from '../../types/api.types'

export type LoginCredentials = {
  email: string
  password: string
}

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await apiRequest<{ success: boolean; data: LoginResponse }>(
    '/api/auth/login',
    {
      method: 'POST',
      body: JSON.stringify(credentials),
    },
  )

  return response.data
}
