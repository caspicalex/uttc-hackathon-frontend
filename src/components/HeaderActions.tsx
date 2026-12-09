import { Link } from 'react-router-dom'
import Icon from './Icon'
import type { User } from '../features/auth/types'
import useUnreadMessageCount from '../features/messages/hooks/useUnreadMessageCount'

type Props = {
  user: User | null
  token: string
}

const HeaderActions = ({ user, token }: Props) => {
  const { unreadCount, hasError } = useUnreadMessageCount(token, user?.id ?? '')
  const notificationLabel = hasError
    ? '未読メッセージ数を読み込めません。メッセージを開く'
    : unreadCount
      ? `未読の会話 ${unreadCount} 件`
      : 'メッセージ通知'

  return (
    <nav className="header-actions" aria-label="アカウントと操作">
      <Link className="sell-button header-action-sell" to="/sell">出品する</Link>
      <Link className="header-action-icon" to="/profile/favorites" aria-label="お気に入り" title="お気に入り">
        <Icon name="heart" size={21} />
      </Link>
      <Link
        className={`header-action-icon notification-action${hasError ? ' notification-error' : ''}`}
        to="/messages"
        aria-label={notificationLabel}
        title={notificationLabel}
      >
        <Icon name="bell" size={21} />
        {unreadCount > 0 && <span className="notification-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>}
        {hasError && unreadCount === 0 && <span className="notification-error-dot" aria-hidden="true">!</span>}
      </Link>
      <Link
        className="header-action-icon header-account"
        to={user ? '/profile' : '/login'}
        aria-label="アカウント"
        title="アカウント"
      >
        {user?.avatarData
          ? <img src={user.avatarData} alt="" />
          : user
            ? <span className="header-account-avatar">{user.name.slice(0, 1)}</span>
            : <Icon name="user" size={21} />}
      </Link>
    </nav>
  )
}

export default HeaderActions
