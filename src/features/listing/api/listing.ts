import { apiRequest } from '../../../utils/apiClient'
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
      quality: input.condition,
      imagePath: input.imageUrl,
    }),
  }, token))

export const generateDescription = (input: {
  title: string
  category: string
  condition: string
}, token: string) => apiRequest<{ description: string }>('/api/ai/description', {
  method: 'POST',
  body: JSON.stringify({
    title: input.title,
    category: input.category,
    quality: input.condition,
  }),
}, token)
