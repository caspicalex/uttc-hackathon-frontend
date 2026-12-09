import { useEffect, useState } from 'react'
import { getConversations } from '../api/messages'
import { countUnreadConversations } from '../../../utils/messageReadState'

const refreshIntervalMs = 30_000

type UnreadState = {
  userId: string
  unreadCount: number
  hasError: boolean
}

const useUnreadMessageCount = (token: string, userId: string) => {
  const [state, setState] = useState<UnreadState>({ userId: '', unreadCount: 0, hasError: false })

  useEffect(() => {
    if (!token || !userId) return

    let active = true
    let inFlight = false
    let refreshAgain = false
    const refresh = async () => {
      if (inFlight) {
        refreshAgain = true
        return
      }
      inFlight = true
      try {
        const conversations = await getConversations(token)
        if (active) {
          setState({ userId, unreadCount: countUnreadConversations(conversations, userId), hasError: false })
        }
      } catch {
        if (active) setState((current) => ({ ...current, userId, hasError: true }))
      } finally {
        inFlight = false
        if (active && refreshAgain) {
          refreshAgain = false
          void refresh()
        }
      }
    }

    void refresh()
    const timer = window.setInterval(() => void refresh(), refreshIntervalMs)
    window.addEventListener('nook:message-read', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('nook:message-read', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [token, userId])

  return {
    unreadCount: token && state.userId === userId ? state.unreadCount : 0,
    hasError: Boolean(token) && state.userId === userId && state.hasError,
  }
}

export default useUnreadMessageCount
