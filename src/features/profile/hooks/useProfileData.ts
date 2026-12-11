import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMyLikes, getMyProducts, getMyPurchases, getProducts } from '../../products/api/products'
import { createConversation } from '../../messages/api/messages'
import type { Product } from '../../products/types'
import { clearSession } from '../../../utils/session'
import { getProductHistory, type ProductHistoryEntry } from '../../../utils/productHistory'
import { isApiError } from '../../../utils/apiClient'
import { showToast } from '../../../utils/toast'
import { useApiErrorHandler } from '../../../hooks/useApiErrorHandler'

export const useProfileData = (token: string, userId: string) => {
  const navigate = useNavigate()
  const { error, setError, fatalError, handleError } = useApiErrorHandler('/profile')
  const [myProducts, setMyProducts] = useState<Product[]>([])
  const [purchases, setPurchases] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([])
  const [history, setHistory] = useState<ProductHistoryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [messageBusyId, setMessageBusyId] = useState('')

  useEffect(() => {
    if (!token || !userId) {
      setLoading(false)
      return
    }
    let active = true
    Promise.all([
      getMyProducts(token),
      getMyPurchases(token),
      getMyLikes(token),
      getProducts(),
    ]).then(([listed, bought, liked, catalog]) => {
      if (!active) return
      setMyProducts(listed)
      setPurchases(bought)
      setFavoriteProducts(liked)
      setAllProducts(catalog)
      setHistory(getProductHistory(userId))
    }).catch((reason: unknown) => {
      if (active) handleError(reason, 'プロフィール情報を読み込めませんでした')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [handleError, token, userId])

  const productSellerMap = useMemo(() => {
    const map = new Map<string, string>()
    for (const product of allProducts) map.set(product.id, product.sellerId)
    for (const product of myProducts) map.set(product.id, product.sellerId)
    return map
  }, [allProducts, myProducts])

  const availableListings = useMemo(
    () => myProducts.filter((product) => product.status === 'available'),
    [myProducts],
  )

  const favorites = useMemo(
    () => favoriteProducts.map((product) => product.id),
    [favoriteProducts],
  )

  const activeTransactions = useMemo(() => {
    const seen = new Set<string>()
    return [...myProducts, ...purchases].filter((product) => {
      if (product.status !== 'in_transaction' || seen.has(product.id)) return false
      seen.add(product.id)
      return true
    })
  }, [myProducts, purchases])

  const transactionProducts = useMemo(() => {
    const seen = new Set<string>()
    return [...activeTransactions, ...purchases].filter((product) => {
      if (seen.has(product.id)) return false
      seen.add(product.id)
      return true
    })
  }, [activeTransactions, purchases])

  const isSellerItem = useCallback((productId: string, sellerId?: string) => (
    Boolean(userId && (sellerId === userId || productSellerMap.get(productId) === userId))
  ), [productSellerMap, userId])

  const openProductMessages = useCallback(async (productId: string, isSeller: boolean) => {
    if (!token) {
      navigate('/login', { state: { from: `/products/${productId}` } })
      return
    }
    if (isSeller) {
      navigate(`/messages?productId=${encodeURIComponent(productId)}&role=seller`)
      return
    }
    setMessageBusyId(productId)
    setError('')
    try {
      const thread = await createConversation(productId, token)
      navigate(`/messages?conversationId=${encodeURIComponent(thread.id)}`)
    } catch (reason) {
      if (isApiError(reason) && reason.status === 404) {
        setHistory((current) => {
          const next = current.filter((entry) => entry.id !== productId)
          localStorage.setItem(`nook-history:${userId}`, JSON.stringify(next))
          return next
        })
        showToast('この商品はすでに削除または出品終了しています。', 'warning')
        navigate('/404')
        return
      }
      handleError(reason, 'メッセージを開けませんでした')
    } finally {
      setMessageBusyId('')
    }
  }, [handleError, navigate, setError, token, userId])

  const clearHistory = useCallback(() => {
    localStorage.removeItem(`nook-history:${userId}`)
    setHistory([])
  }, [userId])

  const signOut = useCallback(() => {
    clearSession()
    navigate('/browse', { replace: true })
  }, [navigate])

  return {
    availableListings,
    purchases,
    favorites,
    favoriteProducts,
    activeTransactions,
    transactionProducts,
    history,
    loading,
    error,
    fatalError,
    messageBusyId,
    isSellerItem,
    openProductMessages,
    clearHistory,
    signOut,
  }
}
