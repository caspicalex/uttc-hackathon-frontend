import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageFrame from '../components/PageFrame'
import { api } from '../lib/api'
import type { Product } from '../lib/api'
import { getSession } from '../lib/session'

type Props = {
  kind: 'listings' | 'purchases'
}

const AccountItemsPage = ({ kind }: Props) => {
  const navigate = useNavigate()
  const session = getSession()
  const token = session?.token ?? ''
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const isListings = kind === 'listings'
  const title = isListings ? '出品した商品' : '購入履歴'

  useEffect(() => {
    if (!token) {
      navigate('/login', { state: { from: `/profile/${kind}` }, replace: true })
      return
    }

    let active = true
    const load = isListings ? api.myProducts(token) : api.myPurchases(token)
    load.then((items) => {
      if (active) setProducts(items)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : `${title}を読み込めませんでした`)
    }).finally(() => {
      if (active) setLoading(false)
    })

    return () => { active = false }
  }, [isListings, kind, navigate, title, token])

  return (
    <PageFrame
      eyebrow={isListings ? 'YOUR LISTINGS' : 'YOUR PURCHASES'}
      title={title}
      description={isListings ? '出品した商品の状態を確認できます。' : 'これまでに購入した商品を確認できます。'}
    >
      <div className="account-items-toolbar">
        <Link className="secondary-button" to="/profile">← マイページ</Link>
        {isListings && <Link className="primary-button" to="/sell">＋ 出品する</Link>}
      </div>
      {loading ? (
        <div className="page-card loading-card">{title}を読み込んでいます…</div>
      ) : error ? (
        <div className="page-card"><p className="page-error" role="alert">{error}</p></div>
      ) : products.length ? (
        <div className="account-product-list">
          {products.map((product) => (
            <article className="account-product" key={product.id}>
              <Link to={`/products/${product.id}`} className="account-product-main">
                <img src={product.imageUrl || '/placeholder.svg'} alt="" />
                <span>
                  <strong>{product.title}</strong>
                  <small>{product.category} · {product.condition}</small>
                  <b>¥{product.price.toLocaleString()}</b>
                </span>
              </Link>
              <span className={`account-product-status status-${product.status}`}>
                {product.status === 'available' ? '出品中' : product.status === 'in_transaction' ? '取引中' : product.status === 'sold' ? '売却済み' : '出品停止中'}
              </span>
            </article>
          ))}
        </div>
      ) : (
        <div className="page-card account-items-empty">
          <span aria-hidden="true">{isListings ? '＋' : '⌕'}</span>
          <h2>{isListings ? 'まだ出品した商品はありません' : '購入履歴はまだありません'}</h2>
          <p>{isListings ? '使わなくなったものを、次の持ち主につないでみませんか？' : '気になる商品を見つけて、新しい出会いを楽しみましょう。'}</p>
          <Link className="primary-button" to={isListings ? '/sell' : '/browse'}>
            {isListings ? '商品を出品する' : '商品を探す'}
          </Link>
        </div>
      )}
    </PageFrame>
  )
}

export default AccountItemsPage
