import type { Conversation } from '../types'
import type { Product } from '../../products/types'

export type RoleFilter = 'all' | 'seller' | 'buyer'

export type ThreadRoleCounts = {
  all: number
  seller: number
  buyer: number
}

export const parseRoleFilter = (value: string | null): RoleFilter =>
  value === 'seller' || value === 'buyer' ? value : 'all'

export const sortThreadsByLatest = (threads: Conversation[]): Conversation[] =>
  [...threads].sort((a, b) => {
    const aTime = a.messages.at(-1)?.createdAt ?? ''
    const bTime = b.messages.at(-1)?.createdAt ?? ''
    return bTime.localeCompare(aTime)
  })

export const filterThreadsByProduct = (
  threads: Conversation[],
  productId: string,
): Conversation[] =>
  productId ? threads.filter((thread) => thread.productId === productId) : threads

export const filterThreadsByRole = (
  threads: Conversation[],
  roleFilter: RoleFilter,
  userId: string,
): Conversation[] => {
  if (roleFilter === 'seller') return threads.filter((thread) => thread.sellerId === userId)
  if (roleFilter === 'buyer') return threads.filter((thread) => thread.buyerId === userId)
  return threads
}

export const countThreadsByRole = (
  threads: Conversation[],
  userId: string,
): ThreadRoleCounts => ({
  all: threads.length,
  seller: threads.filter((thread) => thread.sellerId === userId).length,
  buyer: threads.filter((thread) => thread.buyerId === userId).length,
})

export const buildProductMap = (products: Product[]): Map<string, Product> =>
  new Map(products.map((product) => [product.id, product]))
