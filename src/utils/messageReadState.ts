import type { Conversation } from '../features/messages/types'

const storageKey = (userId: string) => `nook-read-messages:${userId}`

const readMarkers = (userId: string): Record<string, string> => {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey(userId)) ?? '{}')
    if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return {}
    return Object.fromEntries(
      Object.entries(stored).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
    )
  } catch {
    return {}
  }
}

export const isConversationUnread = (conversation: Conversation, userId: string) => {
  const latest = conversation.messages.at(-1)
  return Boolean(latest && latest.senderId !== userId && readMarkers(userId)[conversation.id] !== latest.id)
}

export const countUnreadConversations = (conversations: Conversation[], userId: string) =>
  conversations.filter((conversation) => isConversationUnread(conversation, userId)).length

export const markConversationRead = (conversationId: string, userId: string, lastMessageId?: string) => {
  if (!lastMessageId) return
  const markers = readMarkers(userId)
  if (markers[conversationId] === lastMessageId) return
  localStorage.setItem(storageKey(userId), JSON.stringify({ ...markers, [conversationId]: lastMessageId }))
  window.dispatchEvent(new Event('nook:message-read'))
}
