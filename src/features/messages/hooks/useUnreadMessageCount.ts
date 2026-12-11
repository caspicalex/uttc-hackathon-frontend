import { useEffect, useState } from 'react'
import { getConversations } from '../api/messages'
import type { Conversation } from '../types'
import { countUnreadConversations } from '../../../utils/messageReadState'
import { isApiError } from '../../../utils/apiClient'

const REFRESH_INTERVAL_MS = 5 * 60 * 1000

type UnreadSnapshot = {
  userId: string
  unreadCount: number
  hasError: boolean
}

type SharedStore = {
  token: string
  userId: string
  conversations: Conversation[]
  snapshot: UnreadSnapshot
  inFlight: Promise<void> | null
  lastFetchedAt: number
  timer: number | null
  listeners: Set<(snapshot: UnreadSnapshot) => void>
}

const store: SharedStore = {
  token: '',
  userId: '',
  conversations: [],
  snapshot: { userId: '', unreadCount: 0, hasError: false },
  inFlight: null,
  lastFetchedAt: 0,
  timer: null,
  listeners: new Set(),
}

const emit = () => {
  for (const listener of store.listeners) {
    listener(store.snapshot)
  }
}

const recomputeFromCache = () => {
  if (!store.userId) return
  store.snapshot = {
    userId: store.userId,
    unreadCount: countUnreadConversations(store.conversations, store.userId),
    hasError: false,
  }
  emit()
}

const fetchUnread = async (force = false) => {
  if (!store.token || !store.userId) return
  if (!force && Date.now() - store.lastFetchedAt < REFRESH_INTERVAL_MS) return
  if (store.inFlight) return store.inFlight

  const targetToken = store.token
  const targetUserId = store.userId
  store.inFlight = (async () => {
    try {
      const conversations = await getConversations(targetToken)
      if (store.token === targetToken && store.userId === targetUserId) {
        store.conversations = conversations
        store.lastFetchedAt = Date.now()
        store.snapshot = {
          userId: targetUserId,
          unreadCount: countUnreadConversations(conversations, targetUserId),
          hasError: false,
        }
        emit()
      }
    } catch (reason) {
      if (isApiError(reason) && reason.status === 401) {
        store.token = ''
        store.userId = ''
        store.conversations = []
        store.lastFetchedAt = 0
        store.snapshot = { userId: '', unreadCount: 0, hasError: false }
        stopSharedPolling()
        emit()
        return
      }
      if (store.token === targetToken && store.userId === targetUserId) {
        store.snapshot = { ...store.snapshot, userId: targetUserId, hasError: true }
        emit()
      }
    } finally {
      store.inFlight = null
    }
  })()
  return store.inFlight
}

const startSharedPolling = () => {
  if (store.timer !== null) return
  store.timer = window.setInterval(() => {
    if (document.visibilityState === 'visible') {
      void fetchUnread(true)
    }
  }, REFRESH_INTERVAL_MS)
  window.addEventListener('nook:message-read', recomputeFromCache)
  window.addEventListener('storage', recomputeFromCache)
}

const stopSharedPolling = () => {
  if (store.timer !== null) {
    window.clearInterval(store.timer)
    store.timer = null
  }
  window.removeEventListener('nook:message-read', recomputeFromCache)
  window.removeEventListener('storage', recomputeFromCache)
}

const useUnreadMessageCount = (token: string, userId: string) => {
  const [state, setState] = useState<UnreadSnapshot>(() => (
    token && store.userId === userId
      ? store.snapshot
      : { userId: '', unreadCount: 0, hasError: false }
  ))

  useEffect(() => {
    if (!token || !userId) return

    if (store.token !== token || store.userId !== userId) {
      store.token = token
      store.userId = userId
      store.conversations = []
      store.lastFetchedAt = 0
      store.snapshot = { userId, unreadCount: 0, hasError: false }
    }

    store.listeners.add(setState)
    startSharedPolling()
    void fetchUnread(false)

    return () => {
      store.listeners.delete(setState)
      if (store.listeners.size === 0) {
        stopSharedPolling()
      }
    }
  }, [token, userId])

  return {
    unreadCount: token && state.userId === userId ? state.unreadCount : 0,
    hasError: Boolean(token) && state.userId === userId && state.hasError,
  }
}

export default useUnreadMessageCount
