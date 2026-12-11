import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { PublicUserProfile } from '../../profile/api/publicProfile'
import SellerPolicyBadges from '../../profile/components/SellerPolicyBadges'
import type { ItemComment } from '../api/products'
import type { Product } from '../types'

const conditionNotes: Record<string, string> = {
  '新品、未使用': '購入してから一度も使用していない',
  '未使用に近い': '数回しか使用しておらず、傷や汚れがない',
  '目立った傷や汚れなし': '細かな使用感・傷・汚れはあるが、目立たない',
  'やや傷や汚れあり': '目につく傷や汚れがある',
}

const formatRelativeDate = (iso: string) => {
  const diffMs = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'たった今'
  if (mins < 60) return `${mins}分前`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}時間前`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}日前`
  return new Date(iso).toLocaleDateString('ja-JP')
}

const renderStars = (rating: number) => {
  const filled = Math.round(rating)
  return '★'.repeat(Math.min(5, Math.max(0, filled))) + '☆'.repeat(Math.max(0, 5 - filled))
}

type Props = {
  product: Product
  sellerProfile: PublicUserProfile | null
  comments: ItemComment[]
  commentText: string
  commentBusy: boolean
  commentError: string
  isDemoProduct: boolean
  isLoggedIn: boolean
  onCommentTextChange(text: string): void
  onSubmitComment(event: FormEvent<HTMLFormElement>): void
}

const ProductDetailSections = ({
  product,
  sellerProfile,
  comments,
  commentText,
  commentBusy,
  commentError,
  isDemoProduct,
  isLoggedIn,
  onCommentTextChange,
  onSubmitComment,
}: Props) => (
  <>
    <section className="page-card detail-section-card" aria-labelledby="detail-info-heading">
      <h3 id="detail-info-heading">商品の情報</h3>
      <dl className="detail-info-table">
        <div>
          <dt>カテゴリー</dt>
          <dd className="detail-breadcrumb">
            <Link to={`/items?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
            {product.subcategory && (
              <>
                <span aria-hidden="true">›</span>
                <Link to={`/items?category=${encodeURIComponent(product.category)}&subcategory=${encodeURIComponent(product.subcategory)}`}>
                  {product.subcategory}
                </Link>
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>商品の状態</dt>
          <dd>
            <strong>{product.condition}</strong>
            {conditionNotes[product.condition] && (
              <small className="detail-info-sub">{conditionNotes[product.condition]}</small>
            )}
          </dd>
        </div>
        <div>
          <dt>配送料の負担</dt>
          <dd>送料込み（出品者負担）</dd>
        </div>
        <div>
          <dt>発送までの日数</dt>
          <dd>1〜2日で発送</dd>
        </div>
        <div>
          <dt>出品日</dt>
          <dd>{new Date(product.createdAt).toLocaleDateString('ja-JP')}</dd>
        </div>
      </dl>
    </section>

    <section className="page-card detail-section-card" aria-labelledby="detail-seller-heading">
      <h3 id="detail-seller-heading">出品者</h3>
      <Link className="detail-seller-card" to={`/users/${product.sellerId}`}>
        {sellerProfile?.avatarData ? (
          <img className="detail-seller-avatar" src={sellerProfile.avatarData} alt={product.sellerName} />
        ) : (
          <span className="detail-seller-avatar is-initial" aria-hidden="true">
            {product.sellerName.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="detail-seller-body">
          <div className="detail-seller-name-row">
            <strong>{product.sellerName}</strong>
            <span className="seller-verified-badge">本人確認済</span>
          </div>
          <div className="seller-rating-row">
            <span className="seller-stars" aria-hidden="true">
              {renderStars(sellerProfile?.rating ?? 5)}
            </span>
            <strong>{(sellerProfile?.rating ?? 5).toFixed(1)}</strong>
            <small>({sellerProfile?.reviewCount ?? 0})</small>
          </div>
          <div className="seller-badges-row">
            <span className="seller-trust-pill">★ 高評価</span>
            {sellerProfile && (
              <>
                <span className="seller-trust-pill">出品数 {sellerProfile.listingCount}</span>
                <span className="seller-trust-pill">フォロワー {sellerProfile.followerCount}</span>
                <SellerPolicyBadges
                  noPets={sellerProfile.noPets}
                  nonSmoker={sellerProfile.nonSmoker}
                  instantBuyPolicy={sellerProfile.instantBuyPolicy}
                  priceNegotiationPolicy={sellerProfile.priceNegotiationPolicy}
                />
              </>
            )}
          </div>
        </div>
        <span className="detail-seller-arrow" aria-hidden="true">›</span>
      </Link>
    </section>

    <section className="page-card detail-section-card" aria-labelledby="detail-comments-heading">
      <div className="detail-comments-header">
        <h3 id="detail-comments-heading">コメント ({comments.length})</h3>
        <span className="detail-comments-note">公開コメント（誰でも閲覧できます）</span>
      </div>

      {comments.length === 0 ? (
        <p className="detail-comments-empty">
          まだコメントはありません。商品の状態やサイズなど、気になることがあれば気軽に質問してみましょう。
        </p>
      ) : (
        <ul className="detail-comment-list">
          {comments.map((comment) => (
            <li className="detail-comment-item" key={comment.id}>
              <Link to={`/users/${comment.userId}`} className="detail-comment-avatar-link" aria-label={`${comment.username}のプロフィール`}>
                {comment.avatarData ? (
                  <img className="detail-comment-avatar" src={comment.avatarData} alt="" />
                ) : (
                  <span className="detail-comment-avatar is-initial" aria-hidden="true">
                    {comment.username.slice(0, 1).toUpperCase()}
                  </span>
                )}
              </Link>
              <div className="detail-comment-body">
                <div className="detail-comment-author">
                  <Link to={`/users/${comment.userId}`}>{comment.username}</Link>
                  {comment.isSeller && <span className="detail-comment-seller-badge">出品者</span>}
                  <time dateTime={comment.createdAt}>{formatRelativeDate(comment.createdAt)}</time>
                </div>
                <p className="detail-comment-bubble">{comment.content}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!isDemoProduct && (
        isLoggedIn ? (
          <form className="detail-comment-form" onSubmit={onSubmitComment}>
            <label htmlFor="item-comment-input">商品へのコメント</label>
            <textarea
              id="item-comment-input"
              rows={3}
              maxLength={1000}
              placeholder="サイズ感や状態について質問してみましょう（公開されます）"
              value={commentText}
              onChange={(event) => onCommentTextChange(event.target.value)}
              required
            />
            {commentError && <p className="page-error" role="alert">{commentError}</p>}
            <button className="primary-button" disabled={commentBusy || !commentText.trim()}>
              {commentBusy ? '送信中…' : 'コメントを送信する'}
            </button>
          </form>
        ) : (
          <p className="detail-comment-login">
            コメントを投稿するには <Link to="/login" state={{ from: `/purchase/${product.id}` }}>ログイン</Link> してください。
          </p>
        )
      )}
    </section>
  </>
)

export default ProductDetailSections
