import { apiRequest } from '../../services/api'
import type { Merchant } from '../../types/api.types'

type MerchantResponse = {
  success: boolean
  data: Merchant[]
}

export async function getMerchants(): Promise<Merchant[]> {
  const response = await apiRequest<MerchantResponse>('/api/merchants', {}, true)
  return response.data
}
