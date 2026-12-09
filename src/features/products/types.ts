export type Product = {
  id: string
  title: string
  description: string
  price: number
  category: string
  condition: string
  imageUrl: string
  sellerId: string
  sellerName: string
  status: 'available' | 'in_transaction' | 'sold' | 'paused'
  createdAt: string
}
