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
  isAiGenerated?: boolean
  reactions?: MessageReaction[]
  autoReply?: Message | null
}

export type Conversation = {
  id: string
  productId: string
  buyerId: string
  buyerName: string
  sellerId: string
  sellerName: string
  buyerOnline?: boolean
  sellerOnline?: boolean
  buyerAiAutoReplyEnabled?: boolean
  sellerAiAutoReplyEnabled?: boolean
  buyerAiShareScheduleEnabled?: boolean
  sellerAiShareScheduleEnabled?: boolean
  messages: Message[]
}
