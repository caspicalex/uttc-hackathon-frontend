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
  status: 'available' | 'sold'
  createdAt: string
}

export type User = {
  id: string
  name: string
  email: string
}

export type AuthResult = {
  token: string
  user: User
}

export type Message = {
  id: string
  senderId: string
  senderName: string
  text: string
  createdAt: string
}

export type Conversation = {
  id: string
  productId: string
  buyerId: string
  buyerName: string
  sellerId: string
  sellerName: string
  messages: Message[]
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  const payload: unknown = await response.json()
  if (!response.ok) {
    const message = typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string'
      ? payload.error
      : `APIエラー (${response.status})`
    throw new Error(message)
  }
  return payload as T
}

export const api = {
  products: () => request<Product[]>('/api/products'),
  product: (productId: string) => request<Product>(`/api/products/${productId}`),
  myProducts: (token: string) => request<Product[]>('/api/me/products', {}, token),
  myPurchases: (token: string) => request<Product[]>('/api/me/purchases', {}, token),
  conversations: (token: string) => request<Conversation[]>('/api/conversations', {}, token),
  messages: (conversationId: string, token: string) =>
    request<Message[]>(`/api/conversations/${conversationId}/messages`, {}, token),
  authenticate: (mode: 'login' | 'register', input: {
    name?: string
    email: string
    password: string
  }) => request<AuthResult>(`/api/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify(input),
  }),
  createProduct: (input: Partial<Product>, token: string) =>
    request<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(input),
    }, token),
  purchase: (productId: string, token: string) =>
    request<Product>(`/api/products/${productId}/purchase`, {
      method: 'POST',
    }, token),
  createConversation: (productId: string, token: string) =>
    request<Conversation>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }, token),
  sendMessage: (conversationId: string, text: string, token: string) =>
    request<Message>(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }, token),
  generateDescription: (input: {
    title: string
    category: string
    condition: string
  }) => request<{ description: string }>('/api/ai/description', {
    method: 'POST',
    body: JSON.stringify(input),
  }),
}
