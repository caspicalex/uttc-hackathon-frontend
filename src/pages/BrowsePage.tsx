import { useEffect, useMemo, useState } from 'react'
import type { FormEvent, MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Conversation, Message, Product, User } from '../lib/api'
import { sampleProducts } from '../lib/sampleProducts'
import '../App.css'

const categories = ['すべて', 'ファッション', 'インテリア', '家電・カメラ', 'キッチン']

type Dialog = 'login' | 'sell' | 'chat' | null
type AuthMode = 'login' | 'register'

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    bag: <><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 14 1.2 2.8L23 18l-2.8 1.2L19 22l-1.2-2.8L15 18l2.8-1.2L19 14Z" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
    leaf: <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Z" /><path d="M5 19c3-4 6-6 11-9" /></>,
  }
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  )
}

function BrowsePage() {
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
  const [dialog, setDialog] = useState<Dialog>(null)
  const [authMode, setAuthMode] = useState<AuthMode>('register')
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
    api.products().then((items) => {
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

  function openDialog(next: Dialog) {
    setError('')
    setDialog(next)
  }

  function toggleFavorite(id: string) {
    setFavorites((current) => {
      const updated = current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
      localStorage.setItem('nook-favorites', JSON.stringify(updated))
      return updated
    })
  }

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const result = await api.authenticate(authMode, {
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

  async function submitListing(event: FormEvent<HTMLFormElement>) {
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
      const item = await api.createProduct({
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

  async function generateDescription(event: MouseEvent<HTMLButtonElement>) {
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
      const result = await api.generateDescription({ title, category: categoryValue, condition }, token)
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

  async function buyProduct(item: Product) {
    if (!token) {
      setAuthMode('login')
      setDialog('login')
      return
    }
    setBusy(true)
    try {
      const updated = await api.purchase(item.id, token)
      setProducts((current) => current.map((product) => product.id === updated.id ? updated : product))
      setToast('購入しました。取引メッセージを送れます')
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : '購入できませんでした')
    } finally {
      setBusy(false)
    }
  }

  async function startConversation(item: Product) {
    if (!token) {
      setAuthMode('login')
      setDialog('login')
      return
    }
    setBusy(true)
    setError('')
    try {
      const thread = await api.createConversation(item.id, token)
      setActiveProduct(item)
      setConversation(thread)
      setDialog('chat')
    } catch (reason) {
      setToast(reason instanceof Error ? reason.message : 'メッセージを開始できませんでした')
    } finally {
      setBusy(false)
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!conversation || !token) return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const text = String(form.get('message') ?? '').trim()
    if (!text) return
    setBusy(true)
    try {
      const sent: Message = await api.sendMessage(conversation.id, text, token)
      setConversation((current) => current
        ? { ...current, messages: [...current.messages, sent] }
        : current)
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
        <nav className="header-actions" aria-label="メインメニュー">
          <Link className="nav-link" to="/browse#items"><Icon name="bag" size={18} /><span>商品を探す</span></Link>
          <Link className="nav-link" to="/messages"><Icon name="message" size={18} /><span>メッセージ</span></Link>
          <button className="icon-button favorite-link" onClick={() => setToast(`お気に入り ${favorites.length} 件`)}>
            <Icon name="heart" size={19} /><span>お気に入り</span>
            {favorites.length > 0 && <b className="favorite-count">{favorites.length}</b>}
          </button>
          {user ? (
            <Link className="profile-button" to="/profile">
              <span className="avatar">{user.name.slice(0, 1)}</span><span>{user.name}</span>
            </Link>
          ) : (
            <Link className="login-button" to="/login">ログイン</Link>
          )}
          <Link className="sell-button" to="/sell"><span>＋</span> 出品する</Link>
        </nav>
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
            {[
              ['すべて', '✳', 'all'],
              ['ファッション', '◌', 'fashion'],
              ['インテリア', '⌂', 'interior'],
              ['家電・カメラ', '◎', 'camera'],
              ['キッチン', '♧', 'kitchen'],
            ].map(([label, icon, className]) => (
              <button
                key={label}
                className={`category-chip ${category === label ? 'selected' : ''}`}
                onClick={() => setCategory(label)}
              >
                <span className={`category-icon ${className}`}>{icon}</span>{label}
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
          {visibleProducts.length > 0 ? (
            <div className="product-grid">
              {visibleProducts.map((item, index) => (
                <article className="product-card" key={item.id}>
                  <div className="product-image-wrap">
                    <img className="product-image" src={item.imageUrl || '/placeholder.svg'} alt={item.title} loading={index > 3 ? 'lazy' : 'eager'} />
                    {item.status !== 'available' && <span className="sold-label">{item.status === 'sold' ? 'SOLD OUT' : item.status === 'paused' ? 'PAUSED' : 'IN TRANSACTION'}</span>}
                    <span className="condition-tag">{item.condition === '未使用に近い' ? 'GOOD AS NEW' : 'PRE-LOVED'}</span>
                    <button
                      className={`heart-button ${favorites.includes(item.id) ? 'is-favorite' : ''}`}
                      aria-label={favorites.includes(item.id) ? 'お気に入りを解除' : 'お気に入りに追加'}
                      onClick={() => toggleFavorite(item.id)}
                    ><Icon name="heart" size={19} /></button>
                    <div className="product-actions">
                      <button onClick={() => void startConversation(item)} disabled={busy || !backendReady || user?.id === item.sellerId}><Icon name="message" size={16} /> 質問する</button>
                      <button onClick={() => void buyProduct(item)} disabled={busy || !backendReady || item.status !== 'available' || user?.id === item.sellerId}>
                        {user?.id === item.sellerId
                          ? item.status === 'available' ? '出品中' : item.status === 'sold' ? '売り切れ' : item.status === 'paused' ? '出品停止' : '取引中'
                          : item.status === 'sold' ? 'SOLD' : item.status === 'paused' ? '出品停止' : item.status === 'in_transaction' ? '取引中' : '購入する'}
                      </button>
                    </div>
                  </div>
                  <div className="product-info">
                    <div className="product-meta"><span>{item.category}</span><span className="seller"><i>{item.sellerName.slice(0, 1)}</i>{item.sellerName}</span></div>
                    <h3><Link to={`/purchase/${item.id}`}>{item.title}</Link></h3>
                    <div className="product-price">¥{item.price.toLocaleString()}<small>（送料込み）</small></div>
                  </div>
                </article>
              ))}
            </div>
          ) : productLoadFailed ? (
            <div className="empty-state" role="alert"><span>!</span><h3>商品を読み込めませんでした</h3><p>{backendError}</p></div>
          ) : (
            <div className="empty-state"><span>⌕</span><h3>見つかりませんでした</h3><p>キーワードやカテゴリを変えてみてください。</p></div>
          )}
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
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDialog(null)
        }}>
          <section className={`modal ${dialog === 'chat' ? 'chat-modal' : ''}`} role="dialog" aria-modal="true">
            <button className="modal-close" aria-label="閉じる" onClick={() => setDialog(null)}><Icon name="close" /></button>
            {dialog === 'login' && (
              <>
                <div className="modal-icon"><Icon name="leaf" size={24} /></div>
                <span className="section-kicker">{authMode === 'register' ? 'JOIN THE COMMUNITY' : 'WELCOME BACK'}</span>
                <h2>{authMode === 'register' ? 'nookへようこそ' : 'おかえりなさい'}</h2>
                <p className="modal-description">好きなものとの、新しい出会いを。</p>
                <form className="form-stack" onSubmit={(event) => void submitAuth(event)}>
                  {authMode === 'register' && <label>お名前<input name="name" autoComplete="name" required placeholder="nook 花子" /></label>}
                  <label>メールアドレス<input name="email" type="email" autoComplete="email" required placeholder="hello@example.com" /></label>
                  <label>パスワード<input name="password" type="password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} minLength={8} maxLength={72} required placeholder="8〜72文字" /></label>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button className="form-submit" disabled={busy}>{busy ? '処理中…' : authMode === 'register' ? 'アカウントを作成' : 'ログイン'}</button>
                </form>
                <p className="form-switch">
                  {authMode === 'register' ? 'すでにアカウントをお持ちですか？' : 'はじめての方ですか？'}
                  <button onClick={() => { setAuthMode(authMode === 'register' ? 'login' : 'register'); setError('') }}>
                    {authMode === 'register' ? 'ログイン' : '新規登録'}
                  </button>
                </p>
              </>
            )}
            {dialog === 'sell' && (
              <>
                <div className="modal-icon"><Icon name="bag" size={24} /></div>
                <span className="section-kicker">PASS IT ON</span><h2>新しい持ち主を見つけよう</h2>
                <p className="modal-description">商品のことを教えてください。AIが説明文づくりもお手伝いします。</p>
                <form className="form-stack" onSubmit={(event) => void submitListing(event)}>
                  <label>商品名<input name="title" required placeholder="例：お気に入りのマグカップ" /></label>
                  <div className="form-columns">
                    <label>カテゴリ<select name="category" required defaultValue=""><option value="" disabled>選択してください</option>{categories.slice(1).map((value) => <option key={value}>{value}</option>)}</select></label>
                    <label>商品の状態<select name="condition" defaultValue="目立った傷や汚れなし"><option>新品、未使用</option><option>未使用に近い</option><option>目立った傷や汚れなし</option><option>やや傷や汚れあり</option></select></label>
                  </div>
                  <label>価格（円）<input name="price" type="number" min="1" required placeholder="3000" /></label>
                  <label>写真URL <input name="imageUrl" type="url" placeholder="https://..." /></label>
                  <label>商品説明<textarea name="description" rows={3} required placeholder="商品の魅力や状態を教えてください" /></label>
                  <button className="ai-generate" type="button" onClick={(event) => void generateDescription(event)} disabled={busy}><Icon name="sparkle" size={17} /> AIで説明文をつくる</button>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button className="form-submit" disabled={busy}>{busy ? '処理中…' : '出品する'}</button>
                </form>
                {!token && <p className="form-note">出品にはアカウント登録・ログインが必要です。</p>}
              </>
            )}
            {dialog === 'chat' && activeProduct && conversation && (
              <>
                <div className="chat-product">
                  <img src={activeProduct.imageUrl} alt="" />
                  <div><span>商品について質問</span><strong>{activeProduct.title}</strong><b>¥{activeProduct.price.toLocaleString()}</b></div>
                </div>
                <div className="message-list" aria-live="polite">
                  {conversation.messages.length === 0
                    ? <p className="chat-empty">こんにちは！商品の状態や発送について、気軽に聞いてみましょう。</p>
                    : conversation.messages.map((message) => (
                      <p className={`message-bubble ${message.senderId === user?.id ? 'mine' : ''}`} key={message.id}>{message.text}</p>
                    ))}
                </div>
                <form className="message-form" onSubmit={(event) => void sendMessage(event)}>
                  <input name="message" maxLength={2000} required placeholder="メッセージを入力…" />
                  <button aria-label="送信" disabled={busy}><Icon name="arrow" size={19} /></button>
                </form>
                {error && <p className="form-error" role="alert">{error}</p>}
              </>
            )}
          </section>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default BrowsePage
