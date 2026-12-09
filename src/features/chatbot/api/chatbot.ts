import { apiRequest } from '../../../utils/apiClient'

export type SiteChatHistoryItem = {
  role: 'user' | 'assistant'
  content: string
}

export type SiteChatAction = {
  label: string
  path: string
}

export type SiteChatResponse = {
  reply: string
  action?: SiteChatAction | null
}

export const sendSiteChatMessage = (
  message: string,
  history: SiteChatHistoryItem[],
) =>
  apiRequest<SiteChatResponse>('/api/chat', {
    method: 'POST',
    body: JSON.stringify({
      message,
      history: history.slice(-10),
    }),
  })
