import { apiRequest } from '../../../utils/apiClient'
import type { ShippingAddress } from '../types'

export const updateAvatar = (avatarData: string, token: string) =>
  apiRequest<{ avatarData: string }>('/api/me/avatar', {
    method: 'PUT',
    body: JSON.stringify({ avatarData }),
  }, token)

export const getShippingAddress = (token: string) =>
  apiRequest<ShippingAddress>('/api/me/address', {}, token)

export const saveShippingAddress = (address: ShippingAddress, token: string) =>
  apiRequest<ShippingAddress>('/api/me/address', {
    method: 'PUT',
    body: JSON.stringify(address),
  }, token)
