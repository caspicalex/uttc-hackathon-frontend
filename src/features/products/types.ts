export type Product = {
  id: string
  title: string
  description: string
  price: number
  category: string
  subcategory?: string
  condition: string
  imageUrl: string
  imageUrls?: string[]
  sellerId: string
  sellerName: string
  status: 'available' | 'in_transaction' | 'sold' | 'paused'
  createdAt: string
}
