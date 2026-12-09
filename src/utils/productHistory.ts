import type { Product } from '../features/products/types'

export type ProductHistoryEntry = Pick<
  Product,
  'id' | 'title' | 'price' | 'category' | 'condition' | 'imageUrl' | 'createdAt'
> & {
  sellerId?: string
}

const historyKey = (userId: string) => `nook-history:${userId}`

export const getProductHistory = (userId: string): ProductHistoryEntry[] => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(historyKey(userId)) ?? '[]')
    if (!Array.isArray(stored)) return []
    return stored.filter((entry): entry is ProductHistoryEntry =>
      typeof entry === 'object'
      && entry !== null
      && 'id' in entry && typeof entry.id === 'string'
      && 'title' in entry && typeof entry.title === 'string'
      && 'price' in entry && typeof entry.price === 'number'
      && 'category' in entry && typeof entry.category === 'string'
      && 'condition' in entry && typeof entry.condition === 'string'
      && 'imageUrl' in entry && typeof entry.imageUrl === 'string'
      && 'createdAt' in entry && typeof entry.createdAt === 'string')
  } catch {
    return []
  }
}

export const recordProductView = (userId: string, product: Product) => {
  const entry: ProductHistoryEntry = {
    id: product.id,
    sellerId: product.sellerId,
    title: product.title,
    price: product.price,
    category: product.category,
    condition: product.condition,
    imageUrl: product.imageUrl,
    createdAt: product.createdAt,
  }
  const history = getProductHistory(userId).filter((item) => item.id !== product.id)
  localStorage.setItem(historyKey(userId), JSON.stringify([entry, ...history].slice(0, 50)))
}
