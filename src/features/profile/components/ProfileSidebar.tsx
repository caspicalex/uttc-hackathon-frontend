import { NavLink, useNavigate } from 'react-router-dom'
import { clearSession } from '../../../utils/session'

const sections = [
  {
    title: 'マイページ',
    links: [
      { to: '/profile', label: 'マイページトップ', icon: '⌂' },
      { to: '/profile/favorites', label: 'お気に入り', icon: '♡' },
      { to: '/profile/listings', label: '出品中', icon: '＋' },
      { to: '/profile/transactions', label: '取引中', icon: '▤' },
      { to: '/profile/history', label: '閲覧履歴', icon: '◷' },
    ],
  },
  {
    title: 'アカウント設定',
    links: [
      { to: '/profile/profile', label: 'プロフィール', icon: '◯' },
      { to: '/profile/address', label: 'お届け先住所', icon: '⌖' },
      { to: '/profile/payment', label: '支払い方法', icon: '▤' },
      { to: '/profile/settings', label: '各種設定', icon: '⚙' },
    ],
  },
]

const ProfileSidebar = () => {
  const navigate = useNavigate()

  const logout = () => {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="profile-sidebar" aria-label="マイページメニュー">
      {sections.map((section) => (
        <section className="profile-sidebar-section" key={section.title}>
          <h2>{section.title}</h2>
          {section.links.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/profile'}
              className={({ isActive }) => `profile-sidebar-link${isActive ? ' active' : ''}`}
            >
              <span aria-hidden="true">{icon}</span>{label}
            </NavLink>
          ))}
        </section>
      ))}
      <button className="profile-sidebar-link profile-sidebar-logout" type="button" onClick={logout}>
        <span aria-hidden="true">↪</span>ログアウト
      </button>
    </nav>
  )
}

export default ProfileSidebar
