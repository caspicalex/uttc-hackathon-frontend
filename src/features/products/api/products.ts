import { apiRequest } from '../../../utils/apiClient'
import type { Product } from '../types'

export type ApiProduct = Omit<Product, 'condition' | 'imageUrl' | 'imageUrls' | 'sellerName' | 'status'> & {
  quality: string
  soldStatus: Product['status']
  imagePath: string
  imagePaths?: string[]
  sellerUsername: string
}

export const mapApiProduct = (product: ApiProduct): Product => ({
  id: product.id,
  title: product.title,
  description: product.description,
  price: product.price,
  category: product.category,
  subcategory: product.subcategory ?? '',
  condition: product.quality,
  imageUrl: product.imagePath || product.imagePaths?.[0] || '',
  imageUrls: product.imagePaths?.length ? product.imagePaths : product.imagePath ? [product.imagePath] : [],
  sellerId: product.sellerId,
  sellerName: product.sellerUsername,
  status: product.soldStatus,
  createdAt: product.createdAt,
})

export const getProducts = async () => (await apiRequest<ApiProduct[]>('/api/products')).map(mapApiProduct)

export const getProduct = async (productId: string) =>
  mapApiProduct(await apiRequest<ApiProduct>(`/api/products/${productId}`))

export const getMyProducts = async (token: string) =>
  (await apiRequest<ApiProduct[]>('/api/me/products', {}, token)).map(mapApiProduct)

export const getMyPurchases = async (token: string) =>
  (await apiRequest<ApiProduct[]>('/api/me/purchases', {}, token)).map(mapApiProduct)

export const getMyLikes = async (token: string) =>
  (await apiRequest<ApiProduct[]>('/api/me/likes', {}, token)).map(mapApiProduct)

export type LikeStatus = {
  liked: boolean
  likeCount: number
}

export const likeProduct = (productId: string, token: string) =>
  apiRequest<LikeStatus>(`/api/products/${encodeURIComponent(productId)}/like`, {
    method: 'POST',
  }, token)

export const unlikeProduct = (productId: string, token: string) =>
  apiRequest<LikeStatus>(`/api/products/${encodeURIComponent(productId)}/like`, {
    method: 'DELETE',
  }, token)

export type ItemComment = {
  id: string
  itemId: string
  userId: string
  username: string
  avatarData?: string
  isSeller: boolean
  content: string
  createdAt: string
}

export const getProductComments = (productId: string) =>
  apiRequest<ItemComment[]>(`/api/products/${encodeURIComponent(productId)}/comments`)

export const createProductComment = (productId: string, content: string, token: string) =>
  apiRequest<ItemComment>(`/api/products/${encodeURIComponent(productId)}/comments`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  }, token)

export type AISearchRefinement = {
  question: string
  answer: string
}

export type AISearchFollowUp = {
  question: string
  options: string[]
}

export type AISearchIntent = {
  categories: string[]
  subcategories: string[]
  keywords: string[]
  minPrice?: number | null
  maxPrice?: number | null
  summary: string
  followUp?: AISearchFollowUp | null
}

export const searchProductsWithAI = (query: string, refinements: AISearchRefinement[] = []) =>
  apiRequest<AISearchIntent>('/api/ai/search', {
    method: 'POST',
    body: JSON.stringify({ query, refinements }),
  })
