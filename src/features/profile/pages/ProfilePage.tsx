import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { getMyProducts, getMyPurchases, getProducts } from '../../products/api/products'
import { createConversation } from '../../messages/api/messages'
import type { Product } from '../../products/types'
import type { User } from '../../auth/types'
import { clearSession, getFavorites, getSession } from '../../../utils/session'
import { getProductHistory } from '../../../utils/productHistory'
import type { ProductHistoryEntry } from '../../../utils/productHistory'
import { getShippingAddress, saveShippingAddress } from '../api/profile'
import type { ShippingAddress } from '../types'
import AvatarUploadDialog from '../components/AvatarUploadDialog'
import ProfileSidebar from '../components/ProfileSidebar'
import { bottomNavIcons, profileNavIcons } from '../../../components/icons'
import '../profile.css'

const emptyAddress: ShippingAddress = {
  recipientName: '',
  postalCode: '',
  prefecture: '',
  city: '',
  addressLine1: '',
  addressLine2: '',
  phoneNumber: '',
}

const tabContent: Record<string, { title: string; description: string }> = {
  overview: { title: 'マイページトップ', description: '商品やアカウントの状況をまとめて確認できます。' },
  favorites: { title: 'お気に入り', description: '気になる商品をいつでも見返せます。' },
  listings: { title: '出品中', description: '出品した商品の状態を確認できます。' },
  transactions: { title: '取引中', description: '進行中の取引と購入済みの商品を確認できます。' },
  history: { title: '閲覧履歴', description: '最近チェックした商品を確認できます。' },
  profile: { title: 'プロフィール', description: 'プロフィール情報と画像を管理できます。' },
  address: { title: 'お届け先住所', description: '購入した商品の配送先を登録します。' },
  payment: { title: '支払い方法', description: '安全な決済サービスとの連携について確認できます。' },
  settings: { title: '各種設定', description: '通知などのアカウント設定を管理できます。' },
}

const ProfilePage = () => {
  const navigate = useNavigate()
  const { tab: routeTab } = useParams()
  const session = getSession()
  const token = session?.token ?? ''
  const userId = session?.user.id ?? ''
  const [profileUser, setProfileUser] = useState<User | null>(session?.user ?? null)
  const [myProducts, setMyProducts] = useState<Product[]>([])
  const [purchases, setPurchases] = useState<Product[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [favorites] = useState(() => getFavorites())
  const [history, setHistory] = useState<ProductHistoryEntry[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false)
  const [transactionFilter, setTransactionFilter] = useState<'all' | 'in_transaction' | 'sold'>('all')
  const [address, setAddress] = useState<ShippingAddress>(emptyAddress)
  const [addressLoading, setAddressLoading] = useState(false)
  const [addressBusy, setAddressBusy] = useState(false)
  const [addressError, setAddressError] = useState('')
  const [addressSaved, setAddressSaved] = useState(false)
  const [messageBusyId, setMessageBusyId] = useState('')
  const tab = routeTab === 'purchases' ? 'transactions' : routeTab || 'overview'
  const content = tabContent[tab] ?? tabContent.overview

  useEffect(() => {
    if (routeTab === 'purchases') navigate('/profile/transactions', { replace: true })
  }, [navigate, routeTab])

  useEffect(() => {
    if (!token || !userId) {
      setLoading(false)
      return
    }
    let active = true
    Promise.all([
      getMyProducts(token),
      getMyPurchases(token),
      getProducts(),
    ]).then(([listed, bought, catalog]) => {
      if (!active) return
      setMyProducts(listed)
      setPurchases(bought)
      setAllProducts(catalog)
      setHistory(getProductHistory(userId))
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'プロフィール情報を読み込めませんでした')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [token, userId])

  useEffect(() => {
    if (tab !== 'address' || !token) return
    let active = true
    setAddressLoading(true)
    setAddressError('')
    getShippingAddress(token).then((value) => {
      if (active) setAddress({ ...emptyAddress, ...value })
    }).catch((reason: unknown) => {
      if (active) setAddressError(reason instanceof Error ? reason.message : '住所情報を読み込めませんでした')
    }).finally(() => {
      if (active) setAddressLoading(false)
    })
    return () => { active = false }
  }, [tab, token])

  const signOut = () => {
    clearSession()
    navigate('/browse', { replace: true })
  }

  const updateAddress = (field: keyof ShippingAddress, value: string) => {
    setAddress((current) => ({ ...current, [field]: value }))
    setAddressSaved(false)
  }

  const submitAddress = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setAddressBusy(true)
    setAddressError('')
    setAddressSaved(false)
    try {
      const saved = await saveShippingAddress(address, token)
      setAddress({ ...emptyAddress, ...saved })
      setAddressSaved(true)
    } catch (reason) {
      setAddressError(reason instanceof Error ? reason.message : '住所を保存できませんでした')
    } finally {
      setAddressBusy(false)
    }
  }

  const favoriteProducts = useMemo(
    () => allProducts.filter((product) => favorites.includes(product.id)),
    [allProducts, favorites],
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
  const filteredTransactions = transactionFilter === 'all'
    ? transactionProducts
    : transactionProducts.filter((product) => product.status === transactionFilter)

  const clearHistory = () => {
    localStorage.removeItem(`nook-history:${userId}`)
    setHistory([])
  }

  const isSellerItem = (productId: string, sellerId?: string) =>
    Boolean(
      userId && (
        sellerId === userId
        || myProducts.some((product) => product.id === productId)
        || allProducts.find((product) => product.id === productId)?.sellerId === userId
      ),
    )

  const openProductMessages = async (productId: string, isSeller: boolean) => {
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
      setError(reason instanceof Error ? reason.message : 'メッセージを開けませんでした')
    } finally {
      setMessageBusyId('')
    }
  }

  const saveNotifications = (key: 'messages' | 'favorites', enabled: boolean) => {
    const storageKey = `nook-notifications:${userId}`
    const current = readNotificationSettings(storageKey)
    localStorage.setItem(storageKey, JSON.stringify({ ...current, [key]: enabled }))
  }

  return (
    <PageFrame eyebrow="YOUR NOOK" title="マイページ" description={content.description}>
      {!session || !profileUser ? (
        <div className="page-card sign-in-prompt">
          <h2>ログインして、nookをもっと便利に</h2>
          <p>出品・購入・メッセージやお気に入りをまとめて管理できます。</p>
          <Link className="primary-button" to="/login" state={{ from: '/profile' }}>ログイン</Link>
        </div>
      ) : (
        <div className="profile-layout">
          <ProfileSidebar />
          <section className="profile-main" aria-labelledby="profile-tab-title">
            <header className="profile-main-heading">
              <div><span className="section-kicker">ACCOUNT</span><h2 id="profile-tab-title">{content.title}</h2></div>
              {tab === 'overview' && <Link className="primary-button" to="/sell">＋ 出品する</Link>}
            </header>
            {error && <p className="page-error" role="alert">{error}</p>}
            {loading ? (
              <div className="page-card loading-card">プロフィール情報を読み込んでいます…</div>
            ) : (
              <>
                {tab === 'overview' && (
                  <>
                    <section className="profile-card profile-overview-card">
                      <button className="profile-avatar-button" aria-label="プロフィール画像を変更" onClick={() => setAvatarDialogOpen(true)}>
                        {profileUser.avatarData
                          ? <img src={profileUser.avatarData} alt="" />
                          : <span className="profile-avatar">{profileUser.name.slice(0, 1)}</span>}
                      </button>
                      <div><h3>{profileUser.name}</h3><p>{profileUser.email}</p></div>
                      <Link className="secondary-button" to="/profile/profile">プロフィールを編集</Link>
                    </section>
                    <section className="profile-stats profile-stats-four" aria-label="アカウント概要">
                      <div><strong>{myProducts.filter((product) => product.status === 'available').length}</strong><span>出品中</span></div>
                      <div><strong>{activeTransactions.length}</strong><span>取引中</span></div>
                      <div><strong>{favorites.length}</strong><span>お気に入り</span></div>
                      <div><strong>{history.length}</strong><span>閲覧履歴</span></div>
                    </section>
                    <div className="profile-overview-grid">
                      <OverviewPanel title="出品中の商品" to="/profile/listings" linkLabel="一覧を見る">
                        <ProductList
                          products={myProducts.filter((product) => product.status === 'available').slice(0, 3)}
                          empty="出品した商品はまだありません。"
                          showMessageAction
                          isSellerProduct={() => true}
                          messageBusyId={messageBusyId}
                          onOpenMessage={(productId, isSeller) => void openProductMessages(productId, isSeller)}
                        />
                      </OverviewPanel>
                      <OverviewPanel title="最近見た商品" to="/profile/history" linkLabel="履歴を見る">
                        <HistoryList
                          entries={history.slice(0, 3)}
                          empty="閲覧履歴はまだありません。"
                          showMessageAction
                          isSellerEntry={(entry) => isSellerItem(entry.id, entry.sellerId)}
                          messageBusyId={messageBusyId}
                          onOpenMessage={(productId, isSeller) => void openProductMessages(productId, isSeller)}
                        />
                      </OverviewPanel>
                    </div>
                    <Link className="profile-message-panel" to="/messages"><strong>メッセージ</strong><span>一覧を見る →</span></Link>
                  </>
                )}
                {tab === 'favorites' && <ProductList products={favoriteProducts} empty="お気に入りはまだありません。" emptyLink="/browse" emptyLabel="商品を探す" />}
                {tab === 'listings' && (
                  <ProductList
                    products={myProducts.filter((product) => product.status === 'available')}
                    empty="出品中の商品はありません。"
                    emptyLink="/sell"
                    emptyLabel="商品を出品する"
                    showStatus
                    showMessageAction
                    isSellerProduct={() => true}
                    messageBusyId={messageBusyId}
                    onOpenMessage={(productId, isSeller) => void openProductMessages(productId, isSeller)}
                  />
                )}
                {tab === 'transactions' && (
                  <section className="profile-tab-stack">
                    <div className="transaction-tabs" role="group" aria-label="取引商品の絞り込み">
                      <button
                        type="button"
                        className={transactionFilter === 'all' ? 'active' : ''}
                        aria-pressed={transactionFilter === 'all'}
                        onClick={() => setTransactionFilter('all')}
                      >
                        すべて <span>{transactionProducts.length}</span>
                      </button>
                      <button
                        type="button"
                        className={transactionFilter === 'in_transaction' ? 'active' : ''}
                        aria-pressed={transactionFilter === 'in_transaction'}
                        onClick={() => setTransactionFilter('in_transaction')}
                      >
                        取引中 <span>{activeTransactions.length}</span>
                      </button>
                      <button
                        type="button"
                        className={transactionFilter === 'sold' ? 'active' : ''}
                        aria-pressed={transactionFilter === 'sold'}
                        onClick={() => setTransactionFilter('sold')}
                      >
                        購入済み <span>{purchases.filter((product) => product.status === 'sold').length}</span>
                      </button>
                    </div>
                    <ProductList products={filteredTransactions} empty="この状態の商品はありません。" showStatus />
                    <Link className="profile-message-panel" to="/messages"><strong>取引メッセージ</strong><span>一覧を見る →</span></Link>
                  </section>
                )}
                {tab === 'history' && (
                  <section className="profile-tab-stack">
                    <div className="profile-section-heading">
                      <p>閲覧履歴はこのアカウントのブラウザに保存されます。</p>
                      <button className="text-button" type="button" onClick={clearHistory} disabled={history.length === 0}>履歴を削除</button>
                    </div>
                    <HistoryList
                      entries={history}
                      empty="閲覧履歴はまだありません。商品詳細を開くと、ここに表示されます。"
                      showMessageAction
                      isSellerEntry={(entry) => isSellerItem(entry.id, entry.sellerId)}
                      messageBusyId={messageBusyId}
                      onOpenMessage={(productId, isSeller) => void openProductMessages(productId, isSeller)}
                    />
                  </section>
                )}
                {tab === 'profile' && (
                  <section className="page-card profile-settings-card">
                    <div className="profile-settings-avatar">
                      <button className="profile-avatar-button" aria-label="プロフィール画像を変更" onClick={() => setAvatarDialogOpen(true)}>
                        {profileUser.avatarData
                          ? <img src={profileUser.avatarData} alt="" />
                          : <span className="profile-avatar">{profileUser.name.slice(0, 1)}</span>}
                      </button>
                      <button className="secondary-button" type="button" onClick={() => setAvatarDialogOpen(true)}>画像を変更</button>
                    </div>
                    <dl className="profile-details">
                      <div><dt>ユーザー名</dt><dd>{profileUser.name}</dd></div>
                      <div><dt>メールアドレス</dt><dd>{profileUser.email}</dd></div>
                    </dl>
                    <p className="profile-settings-note">ユーザー名やメールアドレスの変更は、現在のAPIでは利用できません。</p>
                  </section>
                )}
                {tab === 'address' && (
                  <form className="page-card address-form" onSubmit={(event) => void submitAddress(event)}>
                    {addressLoading ? <p>住所情報を読み込んでいます…</p> : (
                      <>
                        <div className="address-form-grid">
                          <label>お届け先氏名<input value={address.recipientName} onChange={(event) => updateAddress('recipientName', event.target.value)} maxLength={100} required /></label>
                          <label>電話番号<input type="tel" value={address.phoneNumber} onChange={(event) => updateAddress('phoneNumber', event.target.value)} maxLength={20} autoComplete="tel" required /></label>
                          <label>郵便番号<input value={address.postalCode} onChange={(event) => updateAddress('postalCode', event.target.value)} maxLength={8} placeholder="123-4567" autoComplete="postal-code" required /></label>
                          <label>都道府県<input value={address.prefecture} onChange={(event) => updateAddress('prefecture', event.target.value)} maxLength={20} autoComplete="address-level1" required /></label>
                          <label className="address-form-wide">市区町村<input value={address.city} onChange={(event) => updateAddress('city', event.target.value)} maxLength={100} autoComplete="address-level2" required /></label>
                          <label className="address-form-wide">番地<input value={address.addressLine1} onChange={(event) => updateAddress('addressLine1', event.target.value)} maxLength={255} autoComplete="street-address" required /></label>
                          <label className="address-form-wide">建物名・部屋番号（任意）<input value={address.addressLine2} onChange={(event) => updateAddress('addressLine2', event.target.value)} maxLength={255} /></label>
                        </div>
                        {addressError && <p className="page-error" role="alert">{addressError}</p>}
                        {addressSaved && <p className="form-success" role="status">お届け先住所を保存しました。</p>}
                        <button className="primary-button" disabled={addressBusy}>{addressBusy ? '保存中…' : '住所を保存する'}</button>
                      </>
                    )}
                  </form>
                )}
                {tab === 'payment' && (
                  <section className="page-card payment-placeholder">
                    <span aria-hidden="true">{profileNavIcons['支払い方法']}</span>
                    <h3>決済サービス連携後に設定できます</h3>
                    <p>現在は決済事業者が接続されていないため、支払い方法を登録できません。カード番号などの決済情報をnookに保存することはありません。</p>
                    <button className="secondary-button" type="button" disabled>決済サービス連携は準備中です</button>
                  </section>
                )}
                {tab === 'settings' && (
                  <section className="page-card profile-settings-card">
                    <h3>通知設定</h3>
                    <NotificationOption
                      storageKey={`nook-notifications:${userId}`}
                      setting="messages"
                      label="メッセージの通知"
                      onSave={saveNotifications}
                    />
                    <NotificationOption
                      storageKey={`nook-notifications:${userId}`}
                      setting="favorites"
                      label="お気に入り商品の更新通知"
                      onSave={saveNotifications}
                    />
                    <div className="profile-signout">
                      <span>このアカウントからログアウトします。</span>
                      <button className="secondary-button" type="button" onClick={signOut}>ログアウト</button>
                    </div>
                  </section>
                )}
              </>
            )}
          </section>
        </div>
      )}
      {avatarDialogOpen && profileUser && (
        <AvatarUploadDialog
          user={profileUser}
          token={token}
          onClose={() => setAvatarDialogOpen(false)}
          onSaved={(user) => {
            setProfileUser(user)
            setAvatarDialogOpen(false)
          }}
        />
      )}
    </PageFrame>
  )
}

type ProductPreview = Pick<Product, 'id' | 'title' | 'price' | 'imageUrl' | 'category' | 'condition' | 'status'> & {
  sellerId?: string
}

const ProductList = ({
  products,
  empty,
  emptyLink,
  emptyLabel,
  showStatus = false,
  showMessageAction = false,
  isSellerProduct,
  messageBusyId = '',
  onOpenMessage,
}: {
  products: ProductPreview[]
  empty: string
  emptyLink?: string
  emptyLabel?: string
  showStatus?: boolean
  showMessageAction?: boolean
  isSellerProduct?(product: ProductPreview): boolean
  messageBusyId?: string
  onOpenMessage?(productId: string, isSeller: boolean): void
}) => products.length ? (
  <div className="profile-product-list">
    {products.map((product) => {
      const isSeller = isSellerProduct?.(product) ?? false
      return (
        <div className="profile-product-row" key={product.id}>
          <Link className="profile-product" to={`/products/${product.id}`}>
            <img src={product.imageUrl || '/placeholder.svg'} alt="" />
            <span><strong>{product.title}</strong><small>{product.category} · {product.condition}</small></span>
            <b>¥{product.price.toLocaleString()}</b>
            {showStatus && <small className={`account-product-status status-${product.status}`}>{statusLabel(product.status)}</small>}
          </Link>
          {showMessageAction && onOpenMessage && (
            <button
              type="button"
              className="secondary-button profile-product-message"
              disabled={messageBusyId === product.id}
              onClick={() => onOpenMessage(product.id, isSeller)}
            >
              <span aria-hidden="true">{bottomNavIcons['メッセージ']}</span>
              {messageBusyId === product.id ? '移動中…' : isSeller ? '問い合わせ' : 'メッセージ'}
            </button>
          )}
        </div>
      )
    })}
  </div>
) : (
  <div className="profile-empty">
    <p>{empty}</p>
    {emptyLink && <Link to={emptyLink}>{emptyLabel ?? '商品を見る'} →</Link>}
  </div>
)

const HistoryList = ({
  entries,
  empty,
  showMessageAction = false,
  isSellerEntry,
  messageBusyId = '',
  onOpenMessage,
}: {
  entries: ProductHistoryEntry[]
  empty: string
  showMessageAction?: boolean
  isSellerEntry?(entry: ProductHistoryEntry): boolean
  messageBusyId?: string
  onOpenMessage?(productId: string, isSeller: boolean): void
}) => entries.length ? (
  <div className="profile-product-list">
    {entries.map((entry) => {
      const isSeller = isSellerEntry?.(entry) ?? false
      return (
        <div className="profile-product-row" key={entry.id}>
          <Link className="profile-product" to={`/products/${entry.id}`}>
            <img src={entry.imageUrl || '/placeholder.svg'} alt="" />
            <span><strong>{entry.title}</strong><small>{entry.category} · {entry.condition}</small></span>
            <b>¥{entry.price.toLocaleString()}</b>
          </Link>
          {showMessageAction && onOpenMessage && (
            <button
              type="button"
              className="secondary-button profile-product-message"
              disabled={messageBusyId === entry.id}
              onClick={() => onOpenMessage(entry.id, isSeller)}
            >
              <span aria-hidden="true">{bottomNavIcons['メッセージ']}</span>
              {messageBusyId === entry.id ? '移動中…' : isSeller ? '問い合わせ' : 'メッセージ'}
            </button>
          )}
        </div>
      )
    })}
  </div>
) : <p className="profile-empty">{empty}</p>

const OverviewPanel = ({
  title,
  to,
  linkLabel,
  children,
}: {
  title: string
  to: string
  linkLabel: string
  children: ReactNode
}) => (
  <section className="profile-overview-panel">
    <header><h3>{title}</h3><Link to={to}>{linkLabel} →</Link></header>
    {children}
  </section>
)

const NotificationOption = ({
  storageKey,
  setting,
  label,
  onSave,
}: {
  storageKey: string
  setting: 'messages' | 'favorites'
  label: string
  onSave(key: 'messages' | 'favorites', enabled: boolean): void
}) => {
  const [enabled, setEnabled] = useState(() => readNotificationSettings(storageKey)[setting])
  return (
    <label className="notification-option">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={enabled}
        onChange={(event) => {
          setEnabled(event.target.checked)
          onSave(setting, event.target.checked)
        }}
      />
    </label>
  )
}

const readNotificationSettings = (storageKey: string): { messages: boolean; favorites: boolean } => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    if (typeof value !== 'object' || value === null) return { messages: true, favorites: true }
    return {
      messages: !('messages' in value) || value.messages !== false,
      favorites: !('favorites' in value) || value.favorites !== false,
    }
  } catch {
    return { messages: true, favorites: true }
  }
}

const statusLabel = (status: Product['status']) => ({
  available: '出品中',
  in_transaction: '取引中',
  sold: '売却済み',
  paused: '出品停止中',
}[status])

export default ProfilePage
