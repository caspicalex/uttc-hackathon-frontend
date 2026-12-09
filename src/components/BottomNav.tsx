import { NavLink } from 'react-router-dom'

const links = [
  { to: '/browse', label: '見つける', icon: '⌕' },
  { to: '/sell', label: '出品する', icon: '＋' },
  { to: '/messages', label: 'メッセージ', icon: '▤' },
  { to: '/profile', label: 'マイページ', icon: '◯' },
]

const BottomNav = () => {
  return (
    <nav className="bottom-nav" aria-label="ページメニュー">
      {links.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `bottom-nav-link${isActive ? ' active' : ''}`}
        >
          <span aria-hidden="true">{icon}</span>
          <small>{label}</small>
        </NavLink>
      ))}
    </nav>
  )
}

export default BottomNav
