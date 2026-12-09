import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageFrame from '../components/PageFrame'
import { api } from '../lib/api'
import type { Conversation, Product } from '../lib/api'
import { clearSession, getFavorites, getSession } from '../lib/session'

export default function ProfilePage() {
  const navigate = useNavigate()
  const session = getSession()
  const token = session?.token ?? ''
  const [myProducts, setMyProducts] = useState<Product[]>([])
  const [purchases, setPurchases] = useState<Product[]>([])
  const [threads, setThreads] = useState<Conversation[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    Promise.all([
      api.myProducts(token),
      api.myPurchases(token),
      api.conversations(token),
      api.products(),
    ]).then(([listed, bought, conversations, catalog]) => {
      if (!active) return
      setMyProducts(listed)
      setPurchases(bought)
      setThreads(conversations)
      setAllProducts(catalog)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'プロフィール情報を読み込めませんでした')
    })
    return () => { active = false }
  }, [token])

  function signOut() {
    clearSession()
    navigate('/browse', { replace: true })
  }

  const favoriteProducts = allProducts.filter((product) => getFavorites().includes(product.id))

  return (
    <PageFrame eyebrow="YOUR NOOK" title="マイページ" description="出品した商品や購入した商品、メッセージを確認できます。">
      {!session ? (
        <div className="page-card sign-in-prompt">
          <h2>ログインして、nookをもっと便利に</h2>
          <p>出品・購入・メッセージやお気に入りをまとめて管理できます。</p>
          <Link className="primary-button" to="/login" state={{ from: '/profile' }}>ログイン</Link>
        </div>
      ) : (
        <>
          <section className="profile-card">
            <span className="profile-avatar">{session.user.name.slice(0, 1)}</span>
            <div><h2>{session.user.name}</h2><p>{session.user.email}</p></div>
            <button className="secondary-button" onClick={signOut}>ログアウト</button>
          </section>
          {error && <p className="page-error" role="alert">{error}</p>}
          <section className="profile-stats" aria-label="アカウント概要">
            <div><strong>{myProducts.length}</strong><span>出品中</span></div>
            <div><strong>{purchases.length}</strong><span>購入した商品</span></div>
            <div><strong>{threads.length}</strong><span>メッセージ</span></div>
          </section>
          <section className="profile-section">
            <div className="profile-section-heading"><h2>出品した商品</h2><div className="profile-section-links"><Link to="/profile/listings">一覧を見る →</Link><Link to="/sell">＋ 出品する</Link></div></div>
            {myProducts.length ? <ProductStrip products={myProducts} /> : <p className="profile-empty">出品した商品はまだありません。</p>}
          </section>
          <section className="profile-section">
            <div className="profile-section-heading"><h2>購入した商品</h2><Link to="/profile/purchases">購入履歴を見る →</Link></div>
            {purchases.length ? <ProductStrip products={purchases} /> : <p className="profile-empty">購入履歴はまだありません。</p>}
          </section>
          <section className="profile-section">
            <div className="profile-section-heading"><h2>お気に入り</h2></div>
            {favoriteProducts.length ? <ProductStrip products={favoriteProducts} /> : <p className="profile-empty">お気に入りはまだありません。</p>}
          </section>
          <Link className="profile-message-link" to="/messages">メッセージ一覧を見る <span>→</span></Link>
        </>
      )}
    </PageFrame>
  )
}

function ProductStrip({ products }: { products: Product[] }) {
  return (
    <div className="profile-product-list">
      {products.map((product) => (
        <Link className="profile-product" to={`/purchase/${product.id}`} key={product.id}>
          <img src={product.imageUrl || '/placeholder.svg'} alt="" />
          <span><strong>{product.title}</strong><small>¥{product.price.toLocaleString()} · {product.status === 'available' ? '出品中' : product.status === 'sold' ? '売り切れ' : product.status === 'paused' ? '出品停止中' : '取引中'}</small></span>
        </Link>
      ))}
    </div>
  )
}
