import { NavLink, useLocation } from 'react-router-dom'
import { bottomNavIcons, type BottomNavIconKey } from './icons'
import { getSession } from '../utils/session'
import useUnreadMessageCount from '../features/messages/hooks/useUnreadMessageCount'

const links: {
  to: string
  label: string
  iconKey: BottomNavIconKey
  primary?: boolean
  showUnread?: boolean
}[] = [
  { to: '/browse', label: '見つける', iconKey: 'browse' },
  { to: '/profile/favorites', label: 'お気に入り', iconKey: 'favorites' },
  { to: '/sell', label: '出品する', iconKey: 'sell', primary: true },
  { to: '/messages', label: 'メッセージ', iconKey: 'messages', showUnread: true },
  { to: '/profile', label: 'マイページ', iconKey: 'profile' },
]

const BottomNav = () => {
  const { pathname } = useLocation()
  const session = getSession()
  const { unreadCount } = useUnreadMessageCount(session?.token ?? '', session?.user.id ?? '')

  return (
    <nav className="bottom-nav" aria-label="ページメニュー">
      <div className="bottom-nav-inner">
        {links.map(({ to, label, iconKey, primary, showUnread }) => {
          const isProfileRoot = to === '/profile'
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => {
                const active = isProfileRoot
                  ? pathname === '/profile' || (pathname.startsWith('/profile/') && pathname !== '/profile/favorites')
                  : isActive
                return `bottom-nav-link${primary ? ' primary' : ''}${active ? ' active' : ''}`
              }}
            >
              <span className="bottom-nav-icon" aria-hidden="true">
                {bottomNavIcons[iconKey]}
                {showUnread && unreadCount > 0 && (
                  <i className="bottom-nav-badge">{unreadCount > 99 ? '99+' : unreadCount}</i>
                )}
              </span>
              <small>{label}</small>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

export default BottomNav
