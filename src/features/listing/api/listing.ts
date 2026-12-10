import { apiRequest, apiUpload } from '../../../utils/apiClient'
import { mapApiProduct, type ApiProduct } from '../../products/api/products'
import type { Product } from '../../products/types'

export const createProduct = async (input: Partial<Product>, token: string) =>
  mapApiProduct(await apiRequest<ApiProduct>('/api/products', {
    method: 'POST',
    body: JSON.stringify({
      title: input.title,
      description: input.description,
      price: input.price,
      category: input.category,
      subcategory: input.subcategory ?? '',
      quality: input.condition,
      imagePath: input.imageUrls?.[0] ?? input.imageUrl,
      imagePaths: input.imageUrls,
    }),
  }, token))

export type ProductDescriptionStyle = 'friendly' | 'simple' | 'polite'

export const generateDescription = (input: {
  title: string
  category: string
  condition: string
  style?: ProductDescriptionStyle
  characterLimit?: 100 | 200 | 300
}, token: string) => apiRequest<{ description: string }>('/api/ai/description', {
  method: 'POST',
  body: JSON.stringify({
    title: input.title,
    category: input.category,
    quality: input.condition,
    style: input.style ?? 'friendly',
    characterLimit: input.characterLimit ?? 100,
  }),
}, token)

export type PriceHistogram = {
  category: string
  subcategory?: string
  fallbackToCategory?: boolean
  sampleSize: number
  minPrice: number
  maxPrice: number
  buckets: { minPrice: number; maxPrice: number; count: number }[]
}

export const getPriceHistogram = (category: string, subcategory?: string) => {
  const params = new URLSearchParams({ category })
  if (subcategory) params.set('subcategory', subcategory)
  return apiRequest<PriceHistogram>(`/api/products/price-histogram?${params.toString()}`)
}

export type ProductModerationResult = {
  is_appropriate: boolean
  violation_category: string
  reason: string
  confidence: number
}

export const moderateProduct = (input: {
  title: string
  description: string
  images: File[]
}, token: string) => {
  const body = new FormData()
  body.set('title', input.title)
  body.set('description', input.description)
  for (const image of input.images) body.append('images', image, image.name)
  return apiUpload<ProductModerationResult>('/api/ai/moderate-product', body, token)
}

export const uploadProductImages = (images: File[], token: string) => {
  const body = new FormData()
  for (const image of images) body.append('images', image, image.name)
  return apiUpload<{ imagePaths: string[] }>('/api/uploads/images', body, token)
}

export type ListingChatMessage = { role: 'user' | 'assistant'; content: string }

export const chatAboutListing = (input: {
  title: string
  category: string
  condition: string
  description: string
  history: ListingChatMessage[]
  message: string
}, token: string) => apiRequest<{ reply: string }>('/api/ai/listing-chat', {
  method: 'POST',
  body: JSON.stringify({
    title: input.title,
    category: input.category,
    quality: input.condition,
    description: input.description,
    history: input.history,
    message: input.message,
  }),
}, token)
