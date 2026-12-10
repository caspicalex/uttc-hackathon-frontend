import { Link } from 'react-router-dom'
import { bottomNavIcons } from '../../../components/icons'
import type { Product } from '../../products/types'
import type { ProductHistoryEntry } from '../../../utils/productHistory'

export type ProductPreview = Pick<
  Product,
  'id' | 'title' | 'price' | 'imageUrl' | 'category' | 'condition' | 'status'
> & {
  sellerId?: string
}

const statusLabel = (status: Product['status']) => ({
  available: '出品中',
  in_transaction: '取引中',
  sold: '売却済み',
  paused: '出品停止中',
}[status])

export const ProfileProductList = ({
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
              <span aria-hidden="true">{bottomNavIcons.messages}</span>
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

export const ProfileHistoryList = ({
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
              <span aria-hidden="true">{bottomNavIcons.messages}</span>
              {messageBusyId === entry.id ? '移動中…' : isSeller ? '問い合わせ' : 'メッセージ'}
            </button>
          )}
        </div>
      )
    })}
  </div>
) : <p className="profile-empty">{empty}</p>
