import { apiRequest } from '../../../utils/apiClient'
import { mapApiProduct, type ApiProduct } from '../../products/api/products'
import type { Product } from '../../products/types'
import type { PolicyChoice } from './preferences'

export type PublicUserProfile = {
  id: string
  username: string
  avatarData?: string
  rating: number
  reviewCount: number
  listingCount: number
  soldCount: number
  followerCount: number
  followingCount: number
  isFollowing: boolean
  noPets?: boolean
  nonSmoker?: boolean
  instantBuyPolicy?: PolicyChoice
  priceNegotiationPolicy?: PolicyChoice
  items: Product[]
  createdAt: string
}

type ApiPublicUserProfile = Omit<PublicUserProfile, 'items'> & {
  items: ApiProduct[]
}

export const getPublicUserProfile = async (userId: string, token?: string): Promise<PublicUserProfile> => {
  const data = await apiRequest<ApiPublicUserProfile>(
    `/api/users/${encodeURIComponent(userId)}`,
    {},
    token || undefined,
  )
  return {
    ...data,
    items: (data.items ?? []).map(mapApiProduct),
  }
}

export type FollowStatus = {
  followerCount: number
  isFollowing: boolean
}

export const followUser = (userId: string, token: string) =>
  apiRequest<FollowStatus>(`/api/users/${encodeURIComponent(userId)}/follow`, { method: 'POST' }, token)

export const unfollowUser = (userId: string, token: string) =>
  apiRequest<FollowStatus>(`/api/users/${encodeURIComponent(userId)}/follow`, { method: 'DELETE' }, token)
