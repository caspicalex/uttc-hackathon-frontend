import { NavLink, useLocation } from 'react-router-dom'
import { bottomNavIcons } from './icons'
import { getSession } from '../utils/session'
import useUnreadMessageCount from '../features/messages/hooks/useUnreadMessageCount'

const links = [
  { to: '/browse', label: '見つける' },
  { to: '/profile/favorites', label: 'お気に入り' },
  { to: '/sell', label: '出品する', primary: true },
  { to: '/messages', label: 'メッセージ', showUnread: true },
  { to: '/profile', label: 'マイページ' },
]

const BottomNav = () => {
  const { pathname } = useLocation()
  const session = getSession()
  const { unreadCount } = useUnreadMessageCount(session?.token ?? '', session?.user.id ?? '')

  return (
    <nav className="bottom-nav" aria-label="ページメニュー">
      <div className="bottom-nav-inner">
        {links.map(({ to, label, primary, showUnread }) => {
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
                {bottomNavIcons[label]}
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
