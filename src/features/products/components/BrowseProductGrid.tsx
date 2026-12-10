import { Link } from 'react-router-dom'
import Icon from '../../../components/Icon'
import type { User } from '../../auth/types'
import type { Product } from '../types'

type Props = {
  products: Product[]
  favorites: string[]
  loading?: boolean
  busy: boolean
  backendReady: boolean
  user: User | null
  loadError?: string
  onToggleFavorite(id: string): void
  onStartConversation(item: Product): void
  onBuyProduct(item: Product): void
}

const BrowseProductGrid = ({
  products,
  favorites,
  loading = false,
  busy,
  backendReady,
  user,
  loadError,
  onToggleFavorite,
  onStartConversation,
  onBuyProduct,
}: Props) => {
  if (loading && products.length === 0) {
    return <div className="empty-state" role="status"><p>商品を読み込んでいます…</p></div>
  }
  if (products.length === 0) {
    return loadError ? (
      <div className="empty-state" role="alert"><span>!</span><h3>商品を読み込めませんでした</h3><p>{loadError}</p></div>
    ) : (
      <div className="empty-state"><span>⌕</span><h3>見つかりませんでした</h3><p>キーワードやカテゴリを変えてみてください。</p></div>
    )
  }

  return (
    <div className="product-grid">
      {products.map((item, index) => (
        <article className="product-card" key={item.id}>
          <div className="product-image-wrap">
            <Link className="product-image-link" to={`/purchase/${item.id}`} aria-label={`${item.title}の詳細を見る`}>
              <img className="product-image" src={item.imageUrl || '/placeholder.svg'} alt={item.title} loading={index > 3 ? 'lazy' : 'eager'} />
              {item.status !== 'available' && <span className="sold-label">{item.status === 'sold' ? 'SOLD OUT' : item.status === 'paused' ? 'PAUSED' : 'IN TRANSACTION'}</span>}
              <span className="condition-tag">{item.condition === '未使用に近い' ? 'GOOD AS NEW' : 'PRE-LOVED'}</span>
            </Link>
            <button
              className={`heart-button ${favorites.includes(item.id) ? 'is-favorite' : ''}`}
              aria-label={favorites.includes(item.id) ? 'お気に入りを解除' : 'お気に入りに追加'}
              title={favorites.includes(item.id) ? 'お気に入りを解除' : 'お気に入りに追加'}
              onClick={() => onToggleFavorite(item.id)}
            ><Icon name="heart" size={19} /></button>
            <div className="product-actions">
              <button onClick={() => onStartConversation(item)} disabled={busy || !backendReady}>
                <Icon name="message" size={16} /> {user?.id === item.sellerId ? '問い合わせを見る' : 'メッセージする'}
              </button>
              <button onClick={() => onBuyProduct(item)} disabled={busy || !backendReady || item.status !== 'available' || user?.id === item.sellerId}>
                {user?.id === item.sellerId
                  ? item.status === 'available' ? '出品中' : item.status === 'sold' ? '売り切れ' : item.status === 'paused' ? '出品停止' : '取引中'
                  : item.status === 'sold' ? 'SOLD' : item.status === 'paused' ? '出品停止' : item.status === 'in_transaction' ? '取引中' : '購入する'}
              </button>
            </div>
          </div>
          <div className="product-info">
            <div className="product-meta">
              <span className="product-category-label">{item.subcategory ? `${item.category} / ${item.subcategory}` : item.category}</span>
              <span className="seller"><i>{item.sellerName.slice(0, 1)}</i>{item.sellerName}</span>
            </div>
            <h3><Link to={`/purchase/${item.id}`}>{item.title}</Link></h3>
            <div className="product-price">¥{item.price.toLocaleString()}<small>（送料込み）</small></div>
          </div>
        </article>
      ))}
    </div>
  )
}

export default BrowseProductGrid
