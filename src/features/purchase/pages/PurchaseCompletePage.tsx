import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { createConversation } from '../../messages/api/messages'
import type { Product } from '../../products/types'
import { getSession } from '../../../utils/session'
import '../purchase.css'

const PurchaseCompletePage = () => {
  const { id = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const session = getSession()
  const state = location.state as { product?: Product } | null
  const product = state?.product
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!product || product.id !== id) {
    return <Navigate to={`/products/${id}`} replace />
  }
  const purchasedProduct = product

  const openConversation = async () => {
    if (!session) {
      navigate('/login', { state: { from: `/purchase/complete/${id}` } })
      return
    }

    setBusy(true)
    setError('')
    try {
      const thread = await createConversation(purchasedProduct.id, session.token)
      navigate(`/messages?conversationId=${thread.id}`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '取引メッセージを開けませんでした')
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageFrame eyebrow="PURCHASE COMPLETE" title="購入が完了しました" description="出品者との取引メッセージから、発送についてご相談ください。">
      <section className="completion-card">
        <span className="completion-mark" aria-hidden="true">✓</span>
        <p>ご購入ありがとうございます。</p>
        <Link className="completion-product" to={`/products/${purchasedProduct.id}`}>
          <img src={purchasedProduct.imageUrl || '/placeholder.svg'} alt="" />
          <span><strong>{purchasedProduct.title}</strong><small>¥{purchasedProduct.price.toLocaleString()}</small></span>
          <b>購入済み</b>
        </Link>
        {error && <p className="page-error completion-error" role="alert">{error}</p>}
        <div className="completion-actions">
          <button className="primary-button" onClick={() => void openConversation()} disabled={busy}>
            {busy ? '会話を準備しています…' : '出品者にメッセージする'}
          </button>
          <Link className="secondary-button" to="/profile/purchases">購入履歴へ</Link>
          <Link className="completion-text-link" to="/browse">商品を探す</Link>
        </div>
      </section>
    </PageFrame>
  )
}

export default PurchaseCompletePage
