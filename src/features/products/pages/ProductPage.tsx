import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { createConversation, getConversations } from '../../messages/api/messages'
import type { Conversation } from '../../messages/types'
import { purchaseProduct } from '../../purchase/api/purchase'
import { getPublicUserProfile, type PublicUserProfile } from '../../profile/api/publicProfile'
import { createProductComment, getProduct, getProductComments, type ItemComment } from '../api/products'
import type { Product } from '../types'
import { sampleProducts } from '../data/sampleProducts'
import { getSession } from '../../../utils/session'
import { recordProductView } from '../../../utils/productHistory'
import { isApiError } from '../../../utils/apiClient'
import { showToast } from '../../../utils/toast'
import { useApiErrorHandler } from '../../../hooks/useApiErrorHandler'
import ErrorPage from '../../../pages/ErrorPage'
import '../products.css'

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

const ProductPage = () => {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const session = getSession()
  const token = session?.token ?? ''
  const userId = session?.user.id ?? ''
  const isDemoProduct = sampleProducts.some((item) => item.id === id)

  const [product, setProduct] = useState<Product | null>(null)
  const [sellerProfile, setSellerProfile] = useState<PublicUserProfile | null>(null)
  const [comments, setComments] = useState<ItemComment[]>([])
  const [commentText, setCommentText] = useState('')
  const [commentBusy, setCommentBusy] = useState(false)
  const [commentError, setCommentError] = useState('')
  const [sellerConversations, setSellerConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const { error, setError, fatalError, handleError, clearErrors } = useApiErrorHandler(`/purchase/${id}`, {
    handleNotFound: true,
  })
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    clearErrors()
    setActiveImageIndex(0)
    setSellerProfile(null)
    setComments([])
    getProduct(id).then((item) => {
      if (!active) return
      setProduct(item)
      if (userId) recordProductView(userId, item)
      getProductComments(item.id)
        .then((list) => { if (active) setComments(list) })
        .catch(() => { if (active) setComments([]) })
      getPublicUserProfile(item.sellerId, token)
        .then((profile) => { if (active) setSellerProfile(profile) })
        .catch(() => { if (active) setSellerProfile(null) })
    }).catch((reason: unknown) => {
      const demoItem = sampleProducts.find((item) => item.id === id)
      if (active && demoItem) {
        setProduct(demoItem)
      } else if (active) {
        handleError(reason, '商品を読み込めませんでした')
      }
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [clearErrors, handleError, id, token, userId])

  const isSeller = Boolean(userId && product && userId === product.sellerId)

  useEffect(() => {
    if (!token || !product || userId !== product.sellerId) {
      setSellerConversations([])
      return
    }
    let active = true
    getConversations(token)
      .then((conversations) => {
        if (active) {
          setSellerConversations(
            conversations.filter(
              (thread) => thread.productId === product.id && thread.sellerId === userId,
            ),
          )
        }
      })
      .catch(() => {
        if (active) setSellerConversations([])
      })
    return () => { active = false }
  }, [product, token, userId])

  const purchase = async () => {
    if (!session) {
      navigate('/login', { state: { from: `/purchase/${id}` } })
      return
    }
    setBusy(true)
    setError('')
    try {
      const updated = await purchaseProduct(id, session.token)
      navigate(`/purchase/complete/${updated.id}`, {
        replace: true,
        state: { product: updated },
      })
    } catch (reason) {
      if (isApiError(reason) && reason.status === 409) {
        showToast('申し訳ありません、この商品はすでに売り切れました。', 'warning')
        setError('この商品はすでに売り切れました。')
        getProduct(id).then((latest) => setProduct(latest)).catch(() => {})
        return
      }
      handleError(reason, '購入できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const openConversation = async () => {
    if (!product) return
    if (!session) {
      navigate('/login', { state: { from: `/purchase/${id}` } })
      return
    }

    setBusy(true)
    setError('')
    try {
      const thread = await createConversation(product.id, session.token)
      navigate(`/messages?conversationId=${thread.id}`)
    } catch (reason) {
      handleError(reason, '会話を開始できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const submitComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!product) return
    if (!session) {
      navigate('/login', { state: { from: `/purchase/${id}` } })
      return
    }
    const content = commentText.trim()
    if (!content) return
    setCommentBusy(true)
    setCommentError('')
    try {
      const created = await createProductComment(product.id, content, session.token)
      setComments((current) => [...current, created])
      setCommentText('')
      showToast('コメントを投稿しました')
    } catch (reason) {
      setCommentError(reason instanceof Error ? reason.message : 'コメントを投稿できませんでした')
    } finally {
      setCommentBusy(false)
    }
  }

  const openSellerMessages = () => {
    if (!product) return
    const params = new URLSearchParams({ productId: product.id, role: 'seller' })
    if (sellerConversations[0]) {
      params.set('conversationId', sellerConversations[0].id)
    }
    navigate(`/messages?${params.toString()}`)
  }

  if (!loading && fatalError) {
    return <ErrorPage code={fatalError} />
  }

  return (
    <PageFrame eyebrow="ITEM DETAILS" title="商品の詳細">
      {loading ? (
        <div className="page-card loading-card">商品を読み込んでいます…</div>
      ) : !product ? (
        <div className="page-card"><p className="page-error">{error || '商品が見つかりませんでした。'}</p><Link to="/browse" className="completion-text-link">商品一覧へ戻る</Link></div>
      ) : (
        <div className="detail-page-stack">
          <article className="detail-card">
            <div className="detail-gallery">
              <img className="detail-image" src={product.imageUrls?.[activeImageIndex] || product.imageUrl || '/placeholder.svg'} alt={product.title} />
              {(product.imageUrls?.length ?? 0) > 1 && (
                <div className="detail-image-thumbnails" aria-label="商品画像">
                  {product.imageUrls?.map((imageUrl, index) => (
                    <button
                      type="button"
                      className={index === activeImageIndex ? 'selected' : ''}
                      aria-label={`商品画像 ${index + 1} を表示`}
                      aria-pressed={index === activeImageIndex}
                      onClick={() => setActiveImageIndex(index)}
                      key={`${imageUrl}-${index}`}
                    >
                      <img src={imageUrl} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="detail-copy">
              <div className="detail-tags">
                <span>{product.category}</span>
                {product.subcategory && <span>{product.subcategory}</span>}
                <span>{product.condition}</span>
              </div>
              <h2>{product.title}</h2>
              <p className="detail-seller">
                出品者 <Link to={`/users/${product.sellerId}`}>{product.sellerName}</Link>
              </p>
              <p className="detail-description">{product.description}</p>
              <p className="detail-price">¥{product.price.toLocaleString()} <small>送料込み</small></p>
              {isDemoProduct && <p className="profile-empty">デモ商品は表示専用です。APIに接続し、データベースに登録された商品をご利用ください。</p>}
              {isSeller && (
                <p className="profile-empty">
                  あなたが出品した商品です。
                  {sellerConversations.length > 0
                    ? `購入希望者から ${sellerConversations.length} 件のDMがあります。`
                    : '購入希望者からDMが届くと、下のボタンから確認・返信できます。'}
                </p>
              )}
              {error && <p className="page-error" role="alert">{error}</p>}
              <div className="detail-actions">
                {isSeller ? (
                  <button className="primary-button" type="button" onClick={openSellerMessages}>
                    この商品へのDMを見る{sellerConversations.length > 0 ? `（${sellerConversations.length}件）` : ''}
                  </button>
                ) : (
                  <>
                    <button className="primary-button" disabled={busy || isDemoProduct || product.status !== 'available'} onClick={() => void purchase()}>
                      {product.status === 'sold'
                        ? '売り切れました'
                        : product.status === 'paused'
                          ? '出品停止中'
                          : product.status === 'in_transaction'
                            ? '取引中'
                            : busy ? '購入手続き中…' : '購入する'}
                    </button>
                    <button className="secondary-button" disabled={busy || isDemoProduct} onClick={() => void openConversation()}>
                      出品者にDMする（非公開）
                    </button>
                  </>
                )}
              </div>
            </div>
          </article>

          <section className="page-card detail-section-card" aria-labelledby="detail-info-heading">
            <h3 id="detail-info-heading">商品の情報</h3>
            <dl className="detail-info-table">
              <div>
                <dt>カテゴリー</dt>
                <dd className="detail-breadcrumb">
                  <Link to={`/browse?category=${encodeURIComponent(product.category)}`}>{product.category}</Link>
                  {product.subcategory && (
                    <>
                      <span aria-hidden="true">›</span>
                      <Link to={`/browse?category=${encodeURIComponent(product.category)}&subcategory=${encodeURIComponent(product.subcategory)}`}>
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
              session ? (
                <form className="detail-comment-form" onSubmit={(event) => void submitComment(event)}>
                  <label htmlFor="item-comment-input">商品へのコメント</label>
                  <textarea
                    id="item-comment-input"
                    rows={3}
                    maxLength={1000}
                    placeholder="サイズ感や状態について質問してみましょう（公開されます）"
                    value={commentText}
                    onChange={(event) => setCommentText(event.target.value)}
                    required
                  />
                  {commentError && <p className="page-error" role="alert">{commentError}</p>}
                  <button className="primary-button" disabled={commentBusy || !commentText.trim()}>
                    {commentBusy ? '送信中…' : 'コメントを送信する'}
                  </button>
                </form>
              ) : (
                <p className="detail-comment-login">
                  コメントを投稿するには <Link to="/login" state={{ from: `/purchase/${id}` }}>ログイン</Link> してください。
                </p>
              )
            )}
          </section>
        </div>
      )}
    </PageFrame>
  )
}

export default ProductPage
