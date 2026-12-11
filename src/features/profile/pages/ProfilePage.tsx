import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { profileNavIcons } from '../../../components/icons'
import ErrorPage from '../../../pages/ErrorPage'
import { getSession } from '../../../utils/session'
import type { User } from '../../auth/types'
import AvatarUploadDialog from '../components/AvatarUploadDialog'
import ProfileAddressTab from '../components/ProfileAddressTab'
import ProfileOverviewTab from '../components/ProfileOverviewTab'
import { ProfileHistoryList, ProfileProductList } from '../components/ProfileProductList'
import ProfileSettingsTab from '../components/ProfileSettingsTab'
import ProfileSidebar from '../components/ProfileSidebar'
import ProfileTransactionsTab from '../components/ProfileTransactionsTab'
import { useProfileData } from '../hooks/useProfileData'
import { useShippingAddressForm } from '../hooks/useShippingAddressForm'
import '../profile.css'

const tabContent: Record<string, { kicker: string; title: string; description: string }> = {
  overview: { kicker: 'OVERVIEW', title: 'マイページトップ', description: '商品やアカウントの状況をまとめて確認できます。' },
  favorites: { kicker: 'FAVORITES', title: 'お気に入り', description: '気になる商品をいつでも見返せます。' },
  listings: { kicker: 'LISTINGS', title: '出品中', description: '出品した商品の状態を確認できます。' },
  transactions: { kicker: 'IN TRANSACTION', title: '取引中', description: '進行中の取引と購入済みの商品を確認できます。' },
  history: { kicker: 'RECENTLY VIEWED', title: '閲覧履歴', description: '最近チェックした商品を確認できます。' },
  profile: { kicker: 'PROFILE', title: 'プロフィール', description: 'プロフィール情報と画像を管理できます。' },
  address: { kicker: 'SHIPPING ADDRESS', title: 'お届け先住所', description: '購入した商品の配送先を登録します。' },
  payment: { kicker: 'PAYMENT', title: '支払い方法', description: '安全な決済サービスとの連携について確認できます。' },
  settings: { kicker: 'SETTINGS', title: '各種設定', description: '通知などのアカウント設定を管理できます。' },
}

const ProfilePage = () => {
  const navigate = useNavigate()
  const { tab: routeTab } = useParams()
  const session = getSession()
  const token = session?.token ?? ''
  const userId = session?.user.id ?? ''
  const [profileUser, setProfileUser] = useState<User | null>(session?.user ?? null)
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false)
  const tab = routeTab === 'purchases' ? 'transactions' : routeTab || 'overview'
  const content = tabContent[tab] ?? tabContent.overview

  const data = useProfileData(token, userId)
  const addressForm = useShippingAddressForm(tab === 'address', token)

  useEffect(() => {
    if (routeTab === 'purchases') navigate('/profile/transactions', { replace: true })
  }, [navigate, routeTab])

  if (data.fatalError) {
    return <ErrorPage code={data.fatalError} />
  }

  const pageTitle = tab === 'overview' ? (
    'マイページ'
  ) : (
    <span className="page-title-breadcrumb">
      <Link to="/profile">マイページ</Link>
      <span className="page-title-separator" aria-hidden="true">›</span>
      <span>{content.title}</span>
    </span>
  )

  return (
    <PageFrame eyebrow="YOUR NOOK" title={pageTitle} description={content.description}>
      {!session || !profileUser ? (
        <div className="page-card sign-in-prompt">
          <h2>ログインして、sotto.をもっと便利に</h2>
          <p>出品・購入・メッセージやお気に入りをまとめて管理できます。</p>
          <Link className="primary-button" to="/login" state={{ from: '/profile' }}>ログイン</Link>
        </div>
      ) : (
        <div className="profile-layout">
          <ProfileSidebar />
          <section className="profile-main" aria-labelledby="profile-tab-title">
            <header className="profile-main-heading">
              <div><span className="section-kicker">{content.kicker}</span><h2 id="profile-tab-title">{content.title}</h2></div>
              {tab === 'overview' && <Link className="primary-button" to="/sell">＋ 出品する</Link>}
            </header>
            {data.error && <p className="page-error" role="alert">{data.error}</p>}
            {data.loading ? (
              <div className="page-card loading-card">プロフィール情報を読み込んでいます…</div>
            ) : (
              <>
                {tab === 'overview' && (
                  <ProfileOverviewTab
                    user={profileUser}
                    availableListings={data.availableListings}
                    activeTransactionsCount={data.activeTransactions.length}
                    favoritesCount={data.favorites.length}
                    history={data.history}
                    messageBusyId={data.messageBusyId}
                    isSellerItem={data.isSellerItem}
                    onOpenAvatarDialog={() => setAvatarDialogOpen(true)}
                    onOpenMessage={(productId, isSeller) => void data.openProductMessages(productId, isSeller)}
                  />
                )}
                {tab === 'favorites' && (
                  <ProfileProductList
                    products={data.favoriteProducts}
                    empty="お気に入りはまだありません。"
                    emptyLink="/browse"
                    emptyLabel="商品を探す"
                  />
                )}
                {tab === 'listings' && (
                  <ProfileProductList
                    products={data.availableListings}
                    empty="出品中の商品はありません。"
                    emptyLink="/sell"
                    emptyLabel="商品を出品する"
                    showStatus
                    showMessageAction
                    isSellerProduct={() => true}
                    messageBusyId={data.messageBusyId}
                    onOpenMessage={(productId, isSeller) => void data.openProductMessages(productId, isSeller)}
                  />
                )}
                {tab === 'transactions' && (
                  <ProfileTransactionsTab
                    transactionProducts={data.transactionProducts}
                    activeTransactionsCount={data.activeTransactions.length}
                    soldPurchasesCount={data.purchases.filter((product) => product.status === 'sold').length}
                  />
                )}
                {tab === 'history' && (
                  <section className="profile-tab-stack">
                    <div className="profile-section-heading">
                      <p>閲覧履歴はこのアカウントのブラウザに保存されます。</p>
                      <button className="text-button" type="button" onClick={data.clearHistory} disabled={data.history.length === 0}>履歴を削除</button>
                    </div>
                    <ProfileHistoryList
                      entries={data.history}
                      empty="閲覧履歴はまだありません。商品詳細を開くと、ここに表示されます。"
                      showMessageAction
                      isSellerEntry={(entry) => data.isSellerItem(entry.id, entry.sellerId)}
                      messageBusyId={data.messageBusyId}
                      onOpenMessage={(productId, isSeller) => void data.openProductMessages(productId, isSeller)}
                    />
                  </section>
                )}
                {tab === 'profile' && (
                  <section className="page-card profile-settings-card">
                    <div className="profile-settings-avatar">
                      <button className="profile-avatar-button" aria-label="プロフィール画像を変更" onClick={() => setAvatarDialogOpen(true)}>
                        {profileUser.avatarData
                          ? <img src={profileUser.avatarData} alt="" />
                          : <span className="profile-avatar">{profileUser.name.slice(0, 1)}</span>}
                      </button>
                      <button className="secondary-button" type="button" onClick={() => setAvatarDialogOpen(true)}>画像を変更</button>
                    </div>
                    <dl className="profile-details">
                      <div><dt>ユーザー名</dt><dd>{profileUser.name}</dd></div>
                      <div><dt>メールアドレス</dt><dd>{profileUser.email}</dd></div>
                    </dl>
                    <p className="profile-settings-note">ユーザー名やメールアドレスの変更は、現在のAPIでは利用できません。</p>
                  </section>
                )}
                {tab === 'address' && (
                  <ProfileAddressTab
                    address={addressForm.address}
                    loading={addressForm.loading}
                    busy={addressForm.busy}
                    error={addressForm.error}
                    saved={addressForm.saved}
                    onChange={addressForm.updateField}
                    onSubmit={(event) => void addressForm.submit(event)}
                  />
                )}
                {tab === 'payment' && (
                  <section className="page-card payment-placeholder">
                    <span aria-hidden="true">{profileNavIcons.payment}</span>
                    <h3>決済サービス連携後に設定できます</h3>
                    <p>現在は決済事業者が接続されていないため、支払い方法を登録できません。カード番号などの決済情報をsotto.に保存することはありません。</p>
                    <button className="secondary-button" type="button" disabled>決済サービス連携は準備中です</button>
                  </section>
                )}
                {tab === 'settings' && (
                  <ProfileSettingsTab userId={userId} />
                )}
              </>
            )}
          </section>
        </div>
      )}
      {avatarDialogOpen && profileUser && (
        <AvatarUploadDialog
          user={profileUser}
          token={token}
          onClose={() => setAvatarDialogOpen(false)}
          onSaved={(user) => {
            setProfileUser(user)
            setAvatarDialogOpen(false)
          }}
        />
      )}
    </PageFrame>
  )
}

export default ProfilePage
