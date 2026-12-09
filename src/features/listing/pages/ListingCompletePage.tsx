import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import type { Product } from '../../products/types'
import '../listing.css'

const ListingCompletePage = () => {
  const { id = '' } = useParams()
  const location = useLocation()
  const state = location.state as { product?: Product } | null
  const product = state?.product

  if (!product || product.id !== id) {
    return <Navigate to={`/products/${id}`} replace />
  }

  return (
    <PageFrame eyebrow="LISTING COMPLETE" title="出品が完了しました" description="商品が一覧に公開されました。">
      <section className="completion-card">
        <div className="listing-completion-success">
          <span className="completion-mark" aria-hidden="true">✓</span>
          <h2>出品完了</h2>
        </div>
        <p>新しい持ち主との出会いをお待ちください。</p>
        <Link className="completion-product" to={`/products/${product.id}`}>
          <img src={product.imageUrl || '/placeholder.svg'} alt="" />
          <span><strong>{product.title}</strong><small>¥{product.price.toLocaleString()}</small></span>
          <b>出品中</b>
        </Link>
        <div className="completion-actions">
          <Link className="primary-button" to={`/products/${product.id}`}>出品した商品を見る</Link>
          <Link className="secondary-button" to="/profile/listings">出品一覧へ</Link>
          <Link className="completion-text-link" to="/browse">商品を探す</Link>
        </div>
      </section>
    </PageFrame>
  )
}

export default ListingCompletePage
