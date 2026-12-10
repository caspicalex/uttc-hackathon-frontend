export type MessageReaction = {
  userId: string
  emoji: string
}

export type Message = {
  id: string
  senderId: string
  senderName: string
  text: string
  createdAt: string
  readAt?: string | null
  reactions?: MessageReaction[]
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
