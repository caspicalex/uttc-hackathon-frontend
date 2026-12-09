import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrowseDialog, { type BrowseAuthMode, type BrowseDialogName } from '../components/BrowseDialog'
import BrowseProductGrid from '../components/BrowseProductGrid'
import Icon from '../../../components/Icon'
import { authenticate } from '../../auth/api/auth'
import type { User } from '../../auth/types'
import { createConversation, getMessages, sendMessage as sendConversationMessage } from '../../messages/api/messages'
import type { Conversation, Message } from '../../messages/types'
import { generateDescription as generateProductDescription, createProduct } from '../../listing/api/listing'
import { purchaseProduct } from '../../purchase/api/purchase'
import { getProducts } from '../api/products'
import type { Product } from '../types'
import { browseCategoryItems, productCategories } from '../data/categories'
import { sampleProducts } from '../data/sampleProducts'
import { listingCategoryIcons } from '../../../components/icons'
import '../products.css'
import HeaderActions from '../../../components/HeaderActions'
import { markConversationRead } from '../../../utils/messageReadState'

const categories = productCategories

const BrowsePage = () => {
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>(import.meta.env.DEV ? sampleProducts : [])
  const [category, setCategory] = useState('すべて')
  const [query, setQuery] = useState('')
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('nook-favorites') ?? '[]') as unknown
      return Array.isArray(saved) && saved.every((id) => typeof id === 'string') ? saved : []
    } catch {
      return []
    }
  })
  const [sortBy, setSortBy] = useState('new')
  const [dialog, setDialog] = useState<BrowseDialogName | null>(null)
  const [authMode, setAuthMode] = useState<BrowseAuthMode>('register')
  const [user, setUser] = useState<User | null>(() => {
    const saved = sessionStorage.getItem('nook-user')
    return saved ? JSON.parse(saved) as User : null
  })
  const [token, setToken] = useState(() => sessionStorage.getItem('nook-token') ?? '')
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
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const visibleProducts = useMemo(() => products.filter((item) => {
    const matchesCategory = category === 'すべて' || item.category === category
    const needle = query.trim().toLowerCase()
    const matchesSearch = !needle || `${item.title} ${item.category} ${item.description}`.toLowerCase().includes(needle)
    return matchesCategory && matchesSearch
  }).sort((first, second) => sortBy === 'price'
    ? first.price - second.price
    : new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime()), [category, products, query, sortBy])
  const productLoadFailed = !backendReady && Boolean(backendError) && !import.meta.env.DEV

  const openDialog = (next: BrowseDialogName) => {
    setError('')
    setDialog(next)
  }

  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const updated = current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
      localStorage.setItem('nook-favorites', JSON.stringify(updated))
      return updated
    })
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
      const hydratedThread = { ...thread, messages }
      setActiveProduct(item)
      setConversation(hydratedThread)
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

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/browse" aria-label="nook ホーム">
          <span className="brand-mark"><Icon name="leaf" size={21} /></span>
          <span>nook<span className="brand-period">.</span></span>
        </Link>
        <div className="search-box">
          <Icon name="search" size={19} />
          <input
            aria-label="商品を検索"
            placeholder="なにをお探しですか？"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </div>
        <HeaderActions user={user} token={token} />
      </header>

      <main>
        {!backendReady && backendError && (
          <div className="connection-note" role="alert">
            {backendError}{import.meta.env.DEV && ' デモ商品を表示中です。API接続を確認すると、商品・出品・購入が連携します。'}
          </div>
        )}
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-dot" /> GOOD THINGS, AGAIN.</div>
            <h1>好きなものを、<br /><span>次の誰かへ。</span></h1>
            <p>使わなくなったものに、新しい出会いを。<br />nookは、ものと人をつなぐフリマアプリです。</p>
            <div className="hero-actions">
              <a className="primary-button" href="#items">商品を見てみる <Icon name="arrow" size={18} /></a>
              <Link className="text-button" to="/sell">出品してみる</Link>
            </div>
            <div className="hero-trust"><span className="trust-avatars"><i>m</i><i>h</i><i>a</i></span><span>12,000人が、ものを大切につなげています</span></div>
          </div>
          <div className="hero-art" aria-label="暮らしに寄り添うアイテム">
            <div className="hero-image hero-image-large">
              <img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=85" alt="花と本のある心地よい部屋" />
            </div>
            <div className="floating-card">
              <div className="floating-image">
                <img src={sampleProducts[2].imageUrl} alt="" />
              </div>
              <div><small>今週のおすすめ</small><strong>小さな花のある暮らし</strong></div>
              <span className="floating-heart"><Icon name="heart" size={17} /></span>
            </div>
            <div className="hero-sparkle sparkle-one">✳</div>
            <div className="hero-sparkle sparkle-two">✳</div>
            <span className="hero-sticker">find<br />your<br />next ♡</span>
          </div>
        </section>

        <section className="category-section" aria-label="カテゴリ">
          <div className="category-heading">
            <div><span className="section-kicker">EXPLORE BY CATEGORY</span><h2>カテゴリから探す</h2></div>
            <span className="category-hint">気になるカテゴリを選んでください <Icon name="arrow" size={16} /></span>
          </div>
          <div className="category-list">
            {browseCategoryItems.map(({ value, iconKey, className }) => (
              <button
                key={value}
                className={`category-chip ${category === value ? 'selected' : ''}`}
                title={`${value}の商品を見る`}
                onClick={() => setCategory(value)}
              >
                <span className={`category-icon ${className}`} aria-hidden="true">{listingCategoryIcons[iconKey]}</span>{value}
              </button>
            ))}
          </div>
        </section>

        <section className="items-section" id="items">
          <div className="items-heading">
            <div><span className="section-kicker">A LITTLE SOMETHING FOR YOU</span><h2>新着アイテム<span className="heading-dot">.</span></h2></div>
            <button className="view-all" onClick={() => { setCategory('すべて'); setQuery('') }}>すべて見る <Icon name="arrow" size={17} /></button>
          </div>
          <div className="items-toolbar">
            <p>{query ? `「${query}」の検索結果` : 'ひとつずつ、次の持ち主を待っているもの。'} <span>{productLoadFailed ? '—' : `${visibleProducts.length}件`}</span></p>
            <label className="sort-control">並び替え <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option value="new">新着順</option><option value="price">価格の低い順</option></select></label>
          </div>
          <BrowseProductGrid
            products={visibleProducts}
            favorites={favorites}
            busy={busy}
            backendReady={backendReady}
            user={user}
            loadError={productLoadFailed ? backendError : undefined}
            onToggleFavorite={toggleFavorite}
            onStartConversation={startConversation}
            onBuyProduct={buyProduct}
          />
        </section>

        <section className="ai-banner">
          <div className="ai-orb"><Icon name="sparkle" size={30} /></div>
          <div className="ai-copy"><span className="section-kicker">A LITTLE HELP FROM AI</span><h2>出品文づくりも、AIと一緒に。</h2><p>商品の魅力が伝わる説明文を、Geminiが提案します。</p></div>
          <button className="ai-banner-button" onClick={() => openDialog('sell')}>AIで出品してみる <Icon name="arrow" size={17} /></button>
          <span className="ai-banner-decoration">✳</span>
        </section>

        <section className="promise-row">
          <div><span className="promise-icon">↗</span><div><strong>気持ちよく、安心して</strong><p>シンプルでわかりやすい取引</p></div></div>
          <div><span className="promise-icon">♧</span><div><strong>ものを大切にする暮らし</strong><p>お気に入りを次の人へつなぐ</p></div></div>
          <div><span className="promise-icon">✳</span><div><strong>AIが出品をお手伝い</strong><p>伝わる商品説明をかんたんに</p></div></div>
        </section>
      </main>

      <footer className="site-footer">
        <Link className="brand footer-brand" to="/browse"><span className="brand-mark"><Icon name="leaf" size={18} /></span><span>nook<span className="brand-period">.</span></span></Link>
        <p>大切なものに、もう一度出会いを。</p>
        <span>© 2026 nook market</span>
      </footer>

      {dialog && (
        <BrowseDialog
          dialog={dialog}
          authMode={authMode}
          categories={categories}
          busy={busy}
          error={error}
          token={token}
          user={user}
          activeProduct={activeProduct}
          conversation={conversation}
          onClose={() => setDialog(null)}
          onChangeAuthMode={(mode) => { setAuthMode(mode); setError('') }}
          onAuthSubmit={submitAuth}
          onListingSubmit={submitListing}
          onGenerateDescription={generateDescription}
          onSendMessage={sendMessage}
        />
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default BrowsePage
