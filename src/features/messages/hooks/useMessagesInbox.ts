import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getConversations, getMessages, sendMessage as sendMessageApi, toggleMessageReaction } from '../api/messages'
import type { Conversation, Message } from '../types'
import { getProduct, getProducts } from '../../products/api/products'
import type { Product } from '../../products/types'
import { getSession } from '../../../utils/session'
import { markConversationRead } from '../../../utils/messageReadState'
import { useApiErrorHandler } from '../../../hooks/useApiErrorHandler'
import {
  buildProductMap,
  countThreadsByRole,
  filterThreadsByProduct,
  filterThreadsByRole,
  sortThreadsByLatest,
  type RoleFilter,
} from '../utils/threadSelectors'
import type { MessagesParamUpdate } from './useMessagesParams'

const MESSAGE_POLL_INTERVAL_MS = 5 * 60 * 1000

type Params = {
  selectedId: string
  productFilter: string
  roleFilter: RoleFilter
  updateParams(next: MessagesParamUpdate, replace?: boolean): void
}

export const useMessagesInbox = ({ selectedId, productFilter, roleFilter, updateParams }: Params) => {
  const session = getSession()
  const token = session?.token ?? ''
  const userId = session?.user.id ?? ''
  const navigate = useNavigate()
  const { error, setError, fatalError, handleError } = useApiErrorHandler('/messages')

  const [threads, setThreads] = useState<Conversation[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [busy, setBusy] = useState(false)
  const refreshRef = useRef<((includeThreads?: boolean) => Promise<void>) | null>(null)

  useEffect(() => {
    if (!token) {
      navigate('/login', { state: { from: '/messages' }, replace: true })
      return
    }
    let active = true
    Promise.all([getConversations(token), getProducts()])
      .then(([conversationList, productList]) => {
        if (!active) return
        setThreads(conversationList)
        setProducts(productList)
      })
      .catch((reason: unknown) => {
        if (active) handleError(reason, 'メッセージ一覧を読み込めませんでした')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [handleError, navigate, token])

  const productMap = useMemo(() => buildProductMap(products), [products])
  const orderedThreads = useMemo(() => sortThreadsByLatest(threads), [threads])
  const productScopedThreads = useMemo(
    () => filterThreadsByProduct(orderedThreads, productFilter),
    [orderedThreads, productFilter],
  )
  const counts = useMemo(
    () => countThreadsByRole(productScopedThreads, userId),
    [productScopedThreads, userId],
  )
  const filteredThreads = useMemo(
    () => filterThreadsByRole(productScopedThreads, roleFilter, userId),
    [productScopedThreads, roleFilter, userId],
  )

  const selectedThread = filteredThreads.find((thread) => thread.id === selectedId)
  const activeConversationId = selectedThread?.id ?? ''
  const targetProductId = selectedThread?.productId ?? productFilter
  const targetProduct = targetProductId ? productMap.get(targetProductId) : undefined

  useEffect(() => {
    if (loading) return
    if (filteredThreads.length > 0 && !selectedThread) {
      updateParams({ conversationId: filteredThreads[0].id }, true)
    }
  }, [filteredThreads, loading, selectedThread, updateParams])

  useEffect(() => {
    if (!targetProductId || targetProduct) return
    let active = true
    getProduct(targetProductId)
      .then((product) => {
        if (active) {
          setProducts((current) => current.some((item) => item.id === product.id)
            ? current
            : [...current, product])
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : '会話の商品情報を読み込めませんでした')
      })
    return () => { active = false }
  }, [setError, targetProduct, targetProductId])

  useEffect(() => {
    if (!token || !activeConversationId) {
      refreshRef.current = null
      setMessages([])
      return
    }
    let active = true
    let inFlight = false
    let lastFetchedAt = 0
    const refresh = async (includeThreads = false) => {
      if (inFlight) return
      inFlight = true
      if (includeThreads) setRefreshing(true)
      try {
        const [latest, conversationList] = includeThreads
          ? await Promise.all([getMessages(activeConversationId, token), getConversations(token)])
          : [await getMessages(activeConversationId, token), null]
        if (active) {
          lastFetchedAt = Date.now()
          setMessages(latest)
          markConversationRead(activeConversationId, userId, latest.at(-1)?.id)
          setThreads((current) => (conversationList ?? current).map((thread) => thread.id === activeConversationId
            ? { ...thread, messages: latest }
            : thread))
          setError('')
        }
      } catch (reason) {
        if (active) handleError(reason, 'メッセージを更新できませんでした')
      } finally {
        inFlight = false
        if (active && includeThreads) setRefreshing(false)
      }
    }
    refreshRef.current = refresh
    void refresh()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, MESSAGE_POLL_INTERVAL_MS)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastFetchedAt >= MESSAGE_POLL_INTERVAL_MS) {
        void refresh()
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      active = false
      refreshRef.current = null
      setRefreshing(false)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [activeConversationId, handleError, setError, token, userId])

  const sendMessage = useCallback(async (text: string): Promise<boolean> => {
    const trimmed = text.trim()
    if (!activeConversationId || !trimmed) return false
    setBusy(true)
    setError('')
    try {
      const sent = await sendMessageApi(activeConversationId, trimmed, token)
      const appended = sent.autoReply ? [sent, sent.autoReply] : [sent]
      const latestId = appended[appended.length - 1].id
      setMessages((current) => [...current, ...appended])
      setThreads((current) => current.map((thread) => thread.id === activeConversationId
        ? { ...thread, messages: [...thread.messages, ...appended] }
        : thread))
      markConversationRead(activeConversationId, userId, latestId)
      return true
    } catch (reason) {
      handleError(reason, '送信できませんでした')
      return false
    } finally {
      setBusy(false)
    }
  }, [activeConversationId, handleError, setError, token, userId])

  const toggleReaction = useCallback(async (messageId: string, emoji: string) => {
    if (!token) return
    try {
      const reactions = await toggleMessageReaction(messageId, emoji, token)
      setMessages((current) => current.map((message) => message.id === messageId
        ? { ...message, reactions }
        : message))
    } catch (reason) {
      handleError(reason, 'リアクションを更新できませんでした')
    }
  }, [handleError, token])

  const refreshNow = useCallback(() => {
    void refreshRef.current?.(true)
  }, [])

  return {
    userId,
    totalThreadsCount: threads.length,
    filteredThreads,
    counts,
    productMap,
    selectedThread,
    messages,
    loading,
    refreshing,
    busy,
    error,
    fatalError,
    sendMessage,
    toggleReaction,
    refreshNow,
  }
}
