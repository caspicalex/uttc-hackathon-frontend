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

type ApiProduct = Omit<Product, 'condition' | 'imageUrl' | 'sellerName' | 'status'> & {
  quality: string
  soldStatus: Product['status']
  imagePath: string
  sellerUsername: string
}

export type User = {
  id: string
  name: string
  email: string
  avatarData?: string
}

export type AuthResult = {
  token: string
  user: User
}

type ApiUser = Omit<User, 'name'> & { username: string }

export type Message = {
  id: string
  senderId: string
  senderName: string
  text: string
  createdAt: string
}

type ApiMessage = Omit<Message, 'senderName'> & { senderUsername: string }

export type Conversation = {
  id: string
  productId: string
  buyerId: string
  buyerName: string
  sellerId: string
  sellerName: string
  messages: Message[]
}

type ApiConversation = Omit<Conversation, 'buyerName' | 'sellerName' | 'messages'> & {
  buyerUsername: string
  sellerUsername: string
  messages: ApiMessage[]
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:8080' : '')).replace(/\/+$/, '')

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  if (!API_BASE_URL) {
    throw new Error('API接続先が未設定です。VITE_API_BASE_URLを設定してください。')
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch (reason) {
    if (reason instanceof TypeError) {
      throw new Error('APIに接続できません。API接続先URLとバックエンドのCORS設定を確認してください。')
    }
    throw reason
  }
  const payload: unknown = await response.json()
  if (!response.ok) {
    const message = typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string'
      ? payload.error
      : `APIエラー (${response.status})`
    throw new Error(message)
  }
  return payload as T
}

function mapProduct(product: ApiProduct): Product {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: product.price,
    category: product.category,
    condition: product.quality,
    imageUrl: product.imagePath,
    sellerId: product.sellerId,
    sellerName: product.sellerUsername,
    status: product.soldStatus,
    createdAt: product.createdAt,
  }
}

function mapMessage(message: ApiMessage): Message {
  return {
    id: message.id,
    senderId: message.senderId,
    senderName: message.senderUsername,
    text: message.text,
    createdAt: message.createdAt,
  }
}

function mapConversation(conversation: ApiConversation): Conversation {
  return {
    id: conversation.id,
    productId: conversation.productId,
    buyerId: conversation.buyerId,
    buyerName: conversation.buyerUsername,
    sellerId: conversation.sellerId,
    sellerName: conversation.sellerUsername,
    messages: conversation.messages.map(mapMessage),
  }
}

export const api = {
  products: async () => (await request<ApiProduct[]>('/api/products')).map(mapProduct),
  product: async (productId: string) => mapProduct(await request<ApiProduct>(`/api/products/${productId}`)),
  myProducts: async (token: string) => (await request<ApiProduct[]>('/api/me/products', {}, token)).map(mapProduct),
  myPurchases: async (token: string) => (await request<ApiProduct[]>('/api/me/purchases', {}, token)).map(mapProduct),
  conversations: async (token: string) => (await request<ApiConversation[]>('/api/conversations', {}, token)).map(mapConversation),
  messages: (conversationId: string, token: string) =>
    request<ApiMessage[]>(`/api/conversations/${conversationId}/messages`, {}, token).then((messages) => messages.map(mapMessage)),
  authenticate: async (mode: 'login' | 'register', input: {
    name?: string
    email: string
    password: string
  }): Promise<AuthResult> => {
    const body = mode === 'register'
      ? { username: input.name, email: input.email, password: input.password }
      : { email: input.email, password: input.password }
    const result = await request<{ token: string; user: ApiUser }>(`/api/auth/${mode}`, {
      method: 'POST',
      body: JSON.stringify(body),
    })
    return {
      token: result.token,
      user: {
        id: result.user.id,
        name: result.user.username,
        email: result.user.email,
        ...(result.user.avatarData ? { avatarData: result.user.avatarData } : {}),
      },
    }
  },
  updateAvatar: (avatarData: string, token: string) =>
    request<{ avatarData: string }>('/api/me/avatar', {
      method: 'PUT',
      body: JSON.stringify({ avatarData }),
    }, token),
  createProduct: async (input: Partial<Product>, token: string) =>
    mapProduct(await request<ApiProduct>('/api/products', {
      method: 'POST',
      body: JSON.stringify({
        title: input.title,
        description: input.description,
        price: input.price,
        category: input.category,
        quality: input.condition,
        imagePath: input.imageUrl,
      }),
    }, token)),
  purchase: async (productId: string, token: string) =>
    mapProduct(await request<ApiProduct>(`/api/products/${productId}/purchase`, {
      method: 'POST',
    }, token)),
  createConversation: async (productId: string, token: string) =>
    mapConversation(await request<ApiConversation>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    }, token)),
  sendMessage: async (conversationId: string, text: string, token: string) =>
    mapMessage(await request<ApiMessage>(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ text }),
    }, token)),
  generateDescription: (input: {
    title: string
    category: string
    condition: string
  }, token: string) => request<{ description: string }>('/api/ai/description', {
    method: 'POST',
    body: JSON.stringify({
      title: input.title,
      category: input.category,
      quality: input.condition,
    }),
  }, token),
}
