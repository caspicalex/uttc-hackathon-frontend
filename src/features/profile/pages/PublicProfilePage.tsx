import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { getSession } from '../../../utils/session'
import { showToast } from '../../../utils/toast'
import { useApiErrorHandler } from '../../../hooks/useApiErrorHandler'
import ErrorPage from '../../../pages/ErrorPage'
import { followUser, getPublicUserProfile, unfollowUser, type PublicUserProfile } from '../api/publicProfile'
import SellerPolicyBadges from '../components/SellerPolicyBadges'
import '../profile.css'
import '../../products/products.css'

const renderStars = (rating: number) => {
  const filled = Math.round(rating)
  return '★'.repeat(Math.min(5, Math.max(0, filled))) + '☆'.repeat(Math.max(0, 5 - filled))
}

const PublicProfilePage = () => {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const session = getSession()
  const token = session?.token ?? ''
  const viewerId = session?.user.id ?? ''

  const [profile, setProfile] = useState<PublicUserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [followBusy, setFollowBusy] = useState(false)
  const [availableOnly, setAvailableOnly] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('すべて')
  const { error, fatalError, handleError, clearErrors } = useApiErrorHandler(`/users/${id}`, {
    handleNotFound: true,
  })

  useEffect(() => {
    let active = true
    setLoading(true)
    clearErrors()
    setSelectedCategory('すべて')
    setAvailableOnly(false)
    getPublicUserProfile(id, token)
      .then((data) => {
        if (active) setProfile(data)
      })
      .catch((reason: unknown) => {
        if (active) handleError(reason, '出品者情報を読み込めませんでした')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [clearErrors, handleError, id, token])

  const categories = useMemo(() => {
    if (!profile) return []
    return Array.from(new Set(profile.items.map((item) => item.subcategory || item.category).filter(Boolean)))
  }, [profile])

  const filteredItems = useMemo(() => {
    if (!profile) return []
    return profile.items.filter((item) => {
      if (availableOnly && item.status !== 'available') return false
      if (selectedCategory !== 'すべて' && (item.subcategory || item.category) !== selectedCategory) return false
      return true
    })
  }, [availableOnly, profile, selectedCategory])

  const toggleFollow = async () => {
    if (!profile) return
    if (!session) {
      navigate('/login', { state: { from: `/users/${id}` } })
      return
    }
    setFollowBusy(true)
    try {
      const next = profile.isFollowing
        ? await unfollowUser(profile.id, session.token)
        : await followUser(profile.id, session.token)
      setProfile((current) => current
        ? { ...current, isFollowing: next.isFollowing, followerCount: next.followerCount }
        : current)
      showToast(next.isFollowing ? `${profile.username}さんをフォローしました` : 'フォローを解除しました')
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'フォローの更新に失敗しました', 'error')
    } finally {
      setFollowBusy(false)
    }
  }

  if (!loading && fatalError) {
    return <ErrorPage code={fatalError} />
  }

  const isOwnProfile = Boolean(viewerId && profile && viewerId === profile.id)

  return (
    <PageFrame eyebrow="SELLER PROFILE" title={profile ? `${profile.username}さんのショップ` : '出品者プロフィール'}>
      {loading ? (
        <div className="page-card loading-card">出品者情報を読み込んでいます…</div>
      ) : !profile ? (
        <div className="page-card">
          <p className="page-error">{error || '出品者が見つかりませんでした。'}</p>
          <Link to="/browse" className="completion-text-link">商品一覧へ戻る</Link>
        </div>
      ) : (
        <div className="public-profile-stack">
          <section className="page-card public-profile-header">
            <div className="public-profile-identity">
              {profile.avatarData ? (
                <img className="public-profile-avatar" src={profile.avatarData} alt={profile.username} />
              ) : (
                <span className="public-profile-avatar is-initial" aria-hidden="true">
                  {profile.username.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="public-profile-meta">
                <div className="public-profile-name-row">
                  <h2>{profile.username}</h2>
                  <span className="seller-verified-badge">本人確認済</span>
                </div>
                <div className="seller-rating-row" aria-label={`評価 ${profile.rating.toFixed(1)}（${profile.reviewCount}件）`}>
                  <span className="seller-stars" aria-hidden="true">{renderStars(profile.rating)}</span>
                  <strong>{profile.rating.toFixed(1)}</strong>
                  <small>({profile.reviewCount}件の取引)</small>
                </div>
              </div>
              {!isOwnProfile && (
                <button
                  type="button"
                  className={profile.isFollowing ? 'secondary-button public-follow-btn' : 'primary-button public-follow-btn'}
                  disabled={followBusy}
                  onClick={() => void toggleFollow()}
                >
                  {profile.isFollowing ? 'フォロー中' : '+ フォロー'}
                </button>
              )}
            </div>

            <div className="public-profile-stats">
              <span><strong>{profile.listingCount}</strong> 出品数</span>
              <span><strong>{profile.followerCount}</strong> フォロワー</span>
              <span><strong>{profile.followingCount}</strong> フォロー中</span>
            </div>

            <div className="seller-badges-row">
              <span className="seller-trust-pill">★ 高評価</span>
              <span className="seller-trust-pill">12時間以内返信</span>
              {profile.soldCount > 0 && <span className="seller-trust-pill">取引実績 {profile.soldCount}件</span>}
              <SellerPolicyBadges
                noPets={profile.noPets}
                nonSmoker={profile.nonSmoker}
                instantBuyPolicy={profile.instantBuyPolicy}
                priceNegotiationPolicy={profile.priceNegotiationPolicy}
              />
            </div>
          </section>

          <section className="public-profile-items">
            <div className="public-profile-filters">
              <label className="public-available-toggle">
                <input
                  type="checkbox"
                  checked={availableOnly}
                  onChange={(event) => setAvailableOnly(event.target.checked)}
                />
                販売中のみ表示
              </label>
              {categories.length > 0 && (
                <div className="subcategory-bar public-category-bar" role="group" aria-label="出品カテゴリ絞り込み">
                  <button
                    type="button"
                    className={`subcategory-pill ${selectedCategory === 'すべて' ? 'selected' : ''}`}
                    onClick={() => setSelectedCategory('すべて')}
                  >
                    すべて
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={`subcategory-pill ${selectedCategory === cat ? 'selected' : ''}`}
                      onClick={() => setSelectedCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {filteredItems.length === 0 ? (
              <div className="empty-state">
                <h3>該当する商品はありません</h3>
                <p>絞り込み条件を変更してご覧ください。</p>
              </div>
            ) : (
              <div className="product-grid">
                {filteredItems.map((item) => (
                  <article className="product-card" key={item.id}>
                    <div className="product-image-wrap">
                      <Link className="product-image-link" to={`/purchase/${item.id}`} aria-label={`${item.title}の詳細を見る`}>
                        <img className="product-image" src={item.imageUrl || '/placeholder.svg'} alt={item.title} loading="lazy" />
                        {item.status !== 'available' && (
                          <span className="sold-label">
                            {item.status === 'sold' ? 'SOLD OUT' : item.status === 'paused' ? 'PAUSED' : 'IN TRANSACTION'}
                          </span>
                        )}
                      </Link>
                    </div>
                    <div className="product-info">
                      <div className="product-meta">
                        <span className="product-category-label">
                          {item.subcategory ? `${item.category} / ${item.subcategory}` : item.category}
                        </span>
                      </div>
                      <h3><Link to={`/purchase/${item.id}`}>{item.title}</Link></h3>
                      <div className="product-price">¥{item.price.toLocaleString()}<small>（送料込み）</small></div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </PageFrame>
  )
}

export default PublicProfilePage
