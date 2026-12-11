import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { createConversation } from '../../messages/api/messages'
import { purchaseProduct } from '../../purchase/api/purchase'
import { getMyLikes, getProducts, likeProduct, searchProductsWithAI, unlikeProduct, type AISearchIntent, type AISearchRefinement } from '../api/products'
import { getSubcategories } from '../data/categories'
import { sampleProducts } from '../data/sampleProducts'
import type { Product } from '../types'
import { getSession } from '../../../utils/session'
import { showToast } from '../../../utils/toast'

const PAGE_SIZE = 24

const scoreProduct = (item: Product, rawQuery: string, intent: AISearchIntent | null): number => {
  const titleLower = item.title.toLowerCase()
  const descLower = item.description.toLowerCase()
  const catLower = `${item.category} ${item.subcategory ?? ''}`.toLowerCase()
  const fullLower = `${titleLower} ${catLower} ${descLower} ${item.sellerName.toLowerCase()}`
  const terms = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)

  if (intent) {
    if (intent.minPrice != null && item.price < intent.minPrice) return 0
    if (intent.maxPrice != null && item.price > intent.maxPrice) return 0
  }

  let score = 0
  if (terms.length > 0 && terms.every((term) => fullLower.includes(term))) score += 100
  for (const term of terms) {
    if (titleLower.includes(term)) score += 60
    else if (descLower.includes(term)) score += 25
  }

  if (intent) {
    if (item.subcategory && intent.subcategories.includes(item.subcategory)) score += 55
    if (intent.categories.includes(item.category)) score += 30
    for (const kw of intent.keywords) {
      const k = kw.toLowerCase()
      if (titleLower.includes(k)) score += 28
      else if (catLower.includes(k)) score += 16
      else if (descLower.includes(k)) score += 12
    }
  }

  return score
}

export type SearchMode = 'ai' | 'keyword'

export const useItemsCatalog = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const session = getSession()
  const token = session?.token ?? ''
  const user = session?.user ?? null

  const query = searchParams.get('q') ?? ''
  const searchMode: SearchMode = searchParams.get('mode') === 'keyword' ? 'keyword' : 'ai'
  const category = searchParams.get('category') || 'すべて'
  const subcategory = searchParams.get('subcategory') || 'すべて'
  const sortBy = searchParams.get('sort') || (query ? 'relevance' : 'new')
  const rawPage = Number(searchParams.get('page') || '1')
  const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1

  const [draftQuery, setDraftQuery] = useState(query)
  const [products, setProducts] = useState<Product[]>(import.meta.env.DEV ? sampleProducts : [])
  const [favorites, setFavorites] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [backendReady, setBackendReady] = useState(false)
  const [backendError, setBackendError] = useState('')
  const [aiIntent, setAiIntent] = useState<AISearchIntent | null>(null)
  const [aiSearching, setAiSearching] = useState(false)
  const [aiResolvedKey, setAiResolvedKey] = useState('')
  const [refinements, setRefinements] = useState<AISearchRefinement[]>([])

  const currentAiKey = useMemo(
    () => (searchMode === 'ai' && query.trim() ? JSON.stringify([query.trim(), refinements]) : ''),
    [query, refinements, searchMode],
  )
  const isAiPending = Boolean(currentAiKey) && (aiSearching || aiResolvedKey !== currentAiKey)

  useEffect(() => {
    setDraftQuery(query)
    setRefinements([])
  }, [query])

  useEffect(() => {
    let active = true
    getProducts().then((items) => {
      if (!active) return
      setProducts(items)
      setBackendReady(true)
      setBackendError('')
    }).catch((reason: unknown) => {
      if (!active) return
      setBackendReady(false)
      setBackendError(reason instanceof Error ? reason.message : '商品を読み込めませんでした')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!token) {
      setFavorites([])
      return
    }
    let active = true
    getMyLikes(token)
      .then((liked) => {
        if (active) setFavorites(liked.map((item) => item.id))
      })
      .catch(() => {})
    return () => { active = false }
  }, [token])

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed || searchMode !== 'ai') {
      setAiIntent(null)
      setAiSearching(false)
      setAiResolvedKey('')
      return
    }
    let active = true
    setAiSearching(true)
    searchProductsWithAI(trimmed, refinements)
      .then((intent) => {
        if (active) setAiIntent(intent)
      })
      .catch(() => {
        if (active) setAiIntent(null)
      })
      .finally(() => {
        if (active) {
          setAiResolvedKey(currentAiKey)
          setAiSearching(false)
        }
      })
    return () => { active = false }
  }, [currentAiKey, query, refinements, searchMode])

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === 'すべて' || (key === 'page' && value === '1')) {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }
    setSearchParams(next)
  }

  const setSearchMode = (mode: SearchMode) => {
    if (mode === searchMode) return
    setRefinements([])
    updateParams({
      mode: mode === 'keyword' ? 'keyword' : null,
      page: '1',
    })
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQ = draftQuery.trim()
    updateParams({ q: nextQ || null, sort: nextQ ? 'relevance' : null, page: '1' })
  }

  const clearSearch = () => {
    setDraftQuery('')
    updateParams({ q: null, sort: null, page: '1' })
  }

  const resetAllFilters = () => {
    setDraftQuery('')
    setRefinements([])
    setSearchParams(new URLSearchParams())
  }

  const selectFollowUp = (question: string, answer: string) => {
    setRefinements((current) => [...current, { question, answer }])
    updateParams({ page: '1' })
  }

  const removeRefinementFrom = (index: number) => {
    setRefinements((current) => current.slice(0, index))
    updateParams({ page: '1' })
  }

  const filteredProducts = useMemo(() => {
    const hasQuery = Boolean(query.trim())
    const scored: { item: Product; score: number }[] = []

    for (const item of products) {
      if (category !== 'すべて' && item.category !== category) continue
      if (subcategory !== 'すべて' && item.subcategory !== subcategory) continue
      if (!hasQuery) {
        scored.push({ item, score: 1 })
        continue
      }
      const score = scoreProduct(item, query, searchMode === 'ai' ? aiIntent : null)
      if (score > 0) scored.push({ item, score })
    }

    scored.sort((a, b) => {
      if (sortBy === 'relevance' && hasQuery && b.score !== a.score) return b.score - a.score
      if (sortBy === 'price-asc') return a.item.price - b.item.price
      if (sortBy === 'price-desc') return b.item.price - a.item.price
      return new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime()
    })

    return scored.map((entry) => entry.item)
  }, [aiIntent, category, products, query, searchMode, sortBy, subcategory])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageProducts = useMemo(
    () => filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredProducts, safePage],
  )

  const toggleFavorite = async (id: string) => {
    if (!token) {
      showToast('お気に入りに登録するにはログインが必要です', 'info')
      navigate('/login', { state: { from: `/items?${searchParams.toString()}` } })
      return
    }
    const alreadyLiked = favorites.includes(id)
    setFavorites((current) => (
      alreadyLiked
        ? current.filter((value) => value !== id)
        : current.includes(id) ? current : [...current, id]
    ))
    try {
      if (alreadyLiked) {
        await unlikeProduct(id, token)
      } else {
        await likeProduct(id, token)
      }
    } catch (reason) {
      setFavorites((current) => (
        alreadyLiked
          ? current.includes(id) ? current : [...current, id]
          : current.filter((value) => value !== id)
      ))
      showToast(reason instanceof Error ? reason.message : 'お気に入りの更新に失敗しました', 'error')
    }
  }

  const startConversation = async (item: Product) => {
    if (!token) {
      navigate('/login', { state: { from: `/items?${searchParams.toString()}` } })
      return
    }
    if (user?.id === item.sellerId) {
      navigate(`/messages?productId=${encodeURIComponent(item.id)}&role=seller`)
      return
    }
    setBusy(true)
    try {
      const thread = await createConversation(item.id, token)
      navigate(`/messages?conversationId=${thread.id}`)
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'メッセージを開始できませんでした', 'error')
    } finally {
      setBusy(false)
    }
  }

  const buyProduct = async (item: Product) => {
    if (!token) {
      navigate('/login', { state: { from: `/purchase/${item.id}` } })
      return
    }
    setBusy(true)
    try {
      const updated = await purchaseProduct(item.id, token)
      setProducts((current) => current.map((p) => p.id === updated.id ? updated : p))
      showToast('購入しました。取引メッセージを送れます')
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : '購入できませんでした', 'error')
    } finally {
      setBusy(false)
    }
  }

  return {
    user,
    query,
    searchMode,
    setSearchMode,
    draftQuery,
    setDraftQuery,
    category,
    subcategory,
    subcategories: getSubcategories(category),
    sortBy,
    favorites,
    loading,
    busy,
    backendReady,
    backendError,
    productLoadFailed: !backendReady && Boolean(backendError) && !import.meta.env.DEV,
    hasActiveFilter: Boolean(query || category !== 'すべて' || subcategory !== 'すべて'),
    aiIntent,
    aiSearching,
    isAiPending,
    refinements,
    filteredCount: filteredProducts.length,
    pageProducts,
    safePage,
    totalPages,
    updateParams,
    handleSearchSubmit,
    clearSearch,
    resetAllFilters,
    selectFollowUp,
    removeRefinementFrom,
    toggleFavorite,
    startConversation,
    buyProduct,
  }
}
