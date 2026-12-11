import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import InfoTooltip from '../../../components/InfoTooltip'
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
import ProductDetailSections from '../components/ProductDetailSections'
import '../products.css'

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
                    <div className="detail-dm-row">
                      <button className="secondary-button detail-dm-button" disabled={busy || isDemoProduct} onClick={() => void openConversation()}>
                        出品者にDMする
                      </button>
                      <InfoTooltip
                        label="DMについての補足"
                        text="出品者とあなただけの1対1の非公開メッセージです。公開での質問はページ下部のコメント欄をご利用ください。"
                        placement="top"
                        align="right"
                      />
                    </div>
                  </>
                )}
              </div>
            </div>
          </article>

          <ProductDetailSections
            product={product}
            sellerProfile={sellerProfile}
            comments={comments}
            commentText={commentText}
            commentBusy={commentBusy}
            commentError={commentError}
            isDemoProduct={isDemoProduct}
            isLoggedIn={Boolean(session)}
            onCommentTextChange={setCommentText}
            onSubmitComment={(event) => void submitComment(event)}
          />
        </div>
      )}
    </PageFrame>
  )
}

export default ProductPage
