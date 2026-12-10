import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { User } from '../../auth/types'
import type { Product } from '../../products/types'
import type { ProductHistoryEntry } from '../../../utils/productHistory'
import { ProfileHistoryList, ProfileProductList } from './ProfileProductList'

type Props = {
  user: User
  availableListings: Product[]
  activeTransactionsCount: number
  favoritesCount: number
  history: ProductHistoryEntry[]
  messageBusyId: string
  isSellerItem(productId: string, sellerId?: string): boolean
  onOpenAvatarDialog(): void
  onOpenMessage(productId: string, isSeller: boolean): void
}

const OverviewPanel = ({
  title,
  to,
  linkLabel,
  children,
}: {
  title: string
  to: string
  linkLabel: string
  children: ReactNode
}) => (
  <section className="profile-overview-panel">
    <header><h3>{title}</h3><Link to={to}>{linkLabel} →</Link></header>
    {children}
  </section>
)

const ProfileOverviewTab = ({
  user,
  availableListings,
  activeTransactionsCount,
  favoritesCount,
  history,
  messageBusyId,
  isSellerItem,
  onOpenAvatarDialog,
  onOpenMessage,
}: Props) => (
  <>
    <section className="profile-card profile-overview-card">
      <button className="profile-avatar-button" aria-label="プロフィール画像を変更" onClick={onOpenAvatarDialog}>
        {user.avatarData
          ? <img src={user.avatarData} alt="" />
          : <span className="profile-avatar">{user.name.slice(0, 1)}</span>}
      </button>
      <div><h3>{user.name}</h3><p>{user.email}</p></div>
      <Link className="secondary-button" to="/profile/profile">プロフィールを編集</Link>
    </section>
    <section className="profile-stats profile-stats-four" aria-label="アカウント概要">
      <div><strong>{availableListings.length}</strong><span>出品中</span></div>
      <div><strong>{activeTransactionsCount}</strong><span>取引中</span></div>
      <div><strong>{favoritesCount}</strong><span>お気に入り</span></div>
      <div><strong>{history.length}</strong><span>閲覧履歴</span></div>
    </section>
    <div className="profile-overview-grid">
      <OverviewPanel title="出品中の商品" to="/profile/listings" linkLabel="一覧を見る">
        <ProfileProductList
          products={availableListings.slice(0, 3)}
          empty="出品した商品はまだありません。"
          showMessageAction
          isSellerProduct={() => true}
          messageBusyId={messageBusyId}
          onOpenMessage={onOpenMessage}
        />
      </OverviewPanel>
      <OverviewPanel title="最近見た商品" to="/profile/history" linkLabel="履歴を見る">
        <ProfileHistoryList
          entries={history.slice(0, 3)}
          empty="閲覧履歴はまだありません。"
          showMessageAction
          isSellerEntry={(entry) => isSellerItem(entry.id, entry.sellerId)}
          messageBusyId={messageBusyId}
          onOpenMessage={onOpenMessage}
        />
      </OverviewPanel>
    </div>
    <Link className="profile-message-panel" to="/messages"><strong>メッセージ</strong><span>一覧を見る →</span></Link>
  </>
)

export default ProfileOverviewTab
