import { apiRequest } from '../../../utils/apiClient'
import type { Conversation, Message } from '../types'

type ApiMessage = Omit<Message, 'senderName'> & { senderUsername: string }
type ApiConversation = Omit<Conversation, 'buyerName' | 'sellerName' | 'messages'> & {
  buyerUsername: string
  sellerUsername: string
  messages: ApiMessage[]
}

const mapMessage = (message: ApiMessage): Message => ({
  id: message.id,
  senderId: message.senderId,
  senderName: message.senderUsername,
  text: message.text,
  createdAt: message.createdAt,
})

const mapConversation = (conversation: ApiConversation): Conversation => ({
  id: conversation.id,
  productId: conversation.productId,
  buyerId: conversation.buyerId,
  buyerName: conversation.buyerUsername,
  sellerId: conversation.sellerId,
  sellerName: conversation.sellerUsername,
  messages: conversation.messages.map(mapMessage),
})

export const getConversations = async (token: string) =>
  (await apiRequest<ApiConversation[]>('/api/conversations', {}, token)).map(mapConversation)

export const getMessages = async (conversationId: string, token: string) =>
  (await apiRequest<ApiMessage[]>(`/api/conversations/${conversationId}/messages`, {}, token)).map(mapMessage)

export const createConversation = async (productId: string, token: string) =>
  mapConversation(await apiRequest<ApiConversation>('/api/conversations', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  }, token))

export const sendMessage = async (conversationId: string, text: string, token: string) =>
  mapMessage(await apiRequest<ApiMessage>(`/api/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  }, token))
