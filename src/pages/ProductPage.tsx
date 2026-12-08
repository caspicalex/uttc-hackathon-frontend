import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageFrame from '../components/PageFrame'
import { api } from '../lib/api'
import type { Product } from '../lib/api'
import { getSession } from '../lib/session'
import { sampleProducts } from '../lib/sampleProducts'

export default function ProductPage() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const session = getSession()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [purchased, setPurchased] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    api.product(id).then((item) => {
      if (active) setProduct(item)
    }).catch((reason: unknown) => {
      const demoItem = sampleProducts.find((item) => item.id === id)
      if (active && demoItem) setProduct(demoItem)
      else if (active) setError(reason instanceof Error ? reason.message : '商品を読み込めませんでした')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [id])

  async function purchase() {
    if (!session) {
      navigate('/login', { state: { from: `/purchase/${id}` } })
      return
    }
    setBusy(true)
    setError('')
    try {
      const updated = await api.purchase(id, session.token)
      setProduct(updated)
      setPurchased(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '購入できませんでした')
    } finally {
      setBusy(false)
    }
  }

  async function openConversation() {
    if (!product) return
    if (!session) {
      navigate('/login', { state: { from: `/purchase/${id}` } })
      return
    }
    setBusy(true)
    setError('')
    try {
      const thread = await api.createConversation(product.id, session.token)
      navigate(`/messages?conversationId=${thread.id}`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '会話を開始できませんでした')
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageFrame eyebrow="ITEM DETAILS" title="商品の詳細" description="気になることは、購入前に出品者へ質問できます。">
      {loading ? (
        <div className="page-card loading-card">商品を読み込んでいます…</div>
      ) : !product ? (
        <div className="page-card"><p className="page-error">{error || '商品が見つかりませんでした。'}</p><Link to="/browse">商品一覧へ戻る</Link></div>
      ) : (
        <article className="detail-card">
          <img className="detail-image" src={product.imageUrl || '/placeholder.svg'} alt={product.title} />
          <div className="detail-copy">
            <div className="detail-tags"><span>{product.category}</span><span>{product.condition}</span></div>
            <h2>{product.title}</h2>
            <p className="detail-seller">出品者 <strong>{product.sellerName}</strong></p>
            <p className="detail-description">{product.description}</p>
            <p className="detail-price">¥{product.price.toLocaleString()} <small>送料込み</small></p>
            {session?.user.id === product.sellerId && <p className="profile-empty">あなたが出品した商品です。</p>}
            {error && <p className="page-error" role="alert">{error}</p>}
            {purchased ? (
              <div className="purchase-complete">
                <strong>購入が完了しました。</strong>
                <button className="primary-button" onClick={() => void openConversation()}>取引メッセージを開く</button>
              </div>
            ) : (
              <div className="detail-actions">
                <button className="primary-button" disabled={busy || product.status !== 'available' || session?.user.id === product.sellerId} onClick={() => void purchase()}>
                  {session?.user.id === product.sellerId ? 'あなたの出品商品' : product.status === 'sold' ? '売り切れ' : product.status === 'paused' ? '出品停止中' : product.status === 'in_transaction' ? '取引中' : busy ? '処理中…' : '購入する'}
                </button>
                <button className="secondary-button" disabled={busy || session?.user.id === product.sellerId} onClick={() => void openConversation()}>出品者に質問する</button>
              </div>
            )}
          </div>
        </article>
      )}
    </PageFrame>
  )
}
