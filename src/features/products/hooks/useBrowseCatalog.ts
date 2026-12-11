import { useEffect, useMemo, useState, type FormEvent, type MouseEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import type { BrowseAuthMode, BrowseDialogName } from '../components/BrowseDialog'
import { authenticate } from '../../auth/api/auth'
import type { User } from '../../auth/types'
import { createConversation, getMessages, sendMessage as sendConversationMessage } from '../../messages/api/messages'
import type { Conversation, Message } from '../../messages/types'
import { generateDescription as generateProductDescription, createProduct } from '../../listing/api/listing'
import { purchaseProduct } from '../../purchase/api/purchase'
import { getMyLikes, getProducts, likeProduct, unlikeProduct } from '../api/products'
import type { Product } from '../types'
import { sampleProducts } from '../data/sampleProducts'
import { markConversationRead } from '../../../utils/messageReadState'
import { showToast } from '../../../utils/toast'

export const useBrowseCatalog = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>(import.meta.env.DEV ? sampleProducts : [])
  const [category, setCategory] = useState(() => searchParams.get('category') || 'すべて')
  const [subcategory, setSubcategory] = useState(() => searchParams.get('subcategory') || 'すべて')
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState<string[]>([])
  const [sortBy, setSortBy] = useState('new')
  const [dialog, setDialog] = useState<BrowseDialogName | null>(null)
  const [authMode, setAuthMode] = useState<BrowseAuthMode>('register')
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('nook-user')
    return saved ? JSON.parse(saved) as User : null
  })
  const [token, setToken] = useState(() => sessionStorage.getItem('nook-token') ?? '')
  const [loading, setLoading] = useState(true)
  const [backendReady, setBackendReady] = useState(false)
  const [backendError, setBackendError] = useState('')
  const [activeProduct, setActiveProduct] = useState<Product | null>(null)
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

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
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const selectCategory = (next: string) => {
    setCategory(next)
    setSubcategory('すべて')
  }

  const visibleProducts = useMemo(() => products.filter((item) => {
    const matchesCategory = category === 'すべて' || item.category === category
    const matchesSubcategory = subcategory === 'すべて' || item.subcategory === subcategory
    const needle = query.trim().toLowerCase()
    const matchesSearch = !needle || `${item.title} ${item.category} ${item.subcategory ?? ''} ${item.description}`.toLowerCase().includes(needle)
    return matchesCategory && matchesSubcategory && matchesSearch
  }).sort((first, second) => sortBy === 'price'
    ? first.price - second.price
    : new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()), [category, products, query, sortBy, subcategory])

  const productLoadFailed = !backendReady && Boolean(backendError) && !import.meta.env.DEV

  const openDialog = (next: BrowseDialogName) => {
    setError('')
    setDialog(next)
  }

  const toggleFavorite = async (id: string) => {
    if (!token) {
      showToast('お気に入りに登録するにはログインが必要です', 'info')
      navigate('/login', { state: { from: '/browse' } })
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

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const result = await authenticate(authMode, {
        ...(authMode === 'register' ? { name: String(form.get('name') ?? '') } : {}),
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
      })
      setToken(result.token)
      setUser(result.user)
      sessionStorage.setItem('nook-token', result.token)
      sessionStorage.setItem('nook-user', JSON.stringify(result.user))
      setDialog(null)
      setToast(`おかえりなさい、${result.user.name}さん`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ログインできませんでした')
    } finally {
      setBusy(false)
    }
  }

  const submitListing = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) {
      setDialog('login')
      setAuthMode('register')
      return
    }
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const item = await createProduct({
        title: String(form.get('title') ?? ''),
        description: String(form.get('description') ?? ''),
        price: Number(form.get('price')),
        category: String(form.get('category') ?? ''),
        subcategory: String(form.get('subcategory') ?? ''),
        condition: String(form.get('condition') ?? ''),
        imageUrl: String(form.get('imageUrl') ?? ''),
      }, token)
      setProducts((current) => [item, ...current])
      setDialog(null)
      setToast('商品を出品しました')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '出品できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const generateDescription = async (event: MouseEvent<HTMLButtonElement>) => {
    if (!token) {
      setDialog('login')
      setAuthMode('register')
      return
    }
    const form = event.currentTarget.form
    if (!form) return
    const values = new FormData(form)
    const title = String(values.get('title') ?? '')
    const categoryValue = String(values.get('category') ?? '')
    const condition = String(values.get('condition') ?? '')
    if (!title || !categoryValue) {
      setError('先に商品名とカテゴリを入力してください')
      return
    }
    setBusy(true)
    setError('')
    try {
      const result = await generateProductDescription({ title, category: categoryValue, condition }, token)
      const description = form.elements.namedItem('description')
      if (description instanceof HTMLTextAreaElement) {
        description.value = result.description
      }
      setToast('AIが商品説明を作成しました')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '説明文を作成できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const buyProduct = async (item: Product) => {
    if (!token) {
      setAuthMode('login')
      setDialog('login')
      return
    }
    setBusy(true)
    try {
      const updated = await purchaseProduct(item.id, token)
      setProducts((current) => current.map((product) => product.id === updated.id ? updated : product))
      setToast('購入しました。取引メッセージを送れます')
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : '購入できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const startConversation = async (item: Product) => {
    if (!token) {
      setAuthMode('login')
      setDialog('login')
      return
    }
    if (user?.id === item.sellerId) {
      navigate(`/messages?productId=${encodeURIComponent(item.id)}&role=seller`)
      return
    }
    setBusy(true)
    setError('')
    try {
      const thread = await createConversation(item.id, token)
      const messages = await getMessages(thread.id, token)
      setActiveProduct(item)
      setConversation({ ...thread, messages })
      setDialog('chat')
      markConversationRead(thread.id, user?.id ?? '', messages.at(-1)?.id)
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : 'メッセージを開始できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!conversation || !token) return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const text = String(form.get('message') ?? '').trim()
    if (!text) return
    setBusy(true)
    try {
      const sent: Message = await sendConversationMessage(conversation.id, text, token)
      setConversation((current) => current
        ? { ...current, messages: [...current.messages, sent] }
        : current)
      markConversationRead(conversation.id, user?.id ?? '', sent.id)
      formElement.reset()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '送信できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const resetFilters = () => {
    setCategory('すべて')
    setSubcategory('すべて')
    setQuery('')
  }

  return {
    category,
    selectCategory,
    subcategory,
    setSubcategory,
    query,
    setQuery,
    favorites,
    sortBy,
    setSortBy,
    dialog,
    setDialog,
    authMode,
    setAuthMode,
    user,
    token,
    loading,
    backendReady,
    backendError,
    productLoadFailed,
    visibleProducts,
    activeProduct,
    conversation,
    toast,
    busy,
    error,
    setError,
    openDialog,
    resetFilters,
    toggleFavorite,
    submitAuth,
    submitListing,
    generateDescription,
    buyProduct,
    startConversation,
    sendMessage,
  }
}
