import { NavLink, useNavigate } from 'react-router-dom'
import { profileNavIcons } from '../../../components/icons'
import { clearSession } from '../../../utils/session'

const sections = [
  {
    title: 'マイページ',
    links: [
      { to: '/profile', label: 'マイページトップ' },
      { to: '/profile/favorites', label: 'お気に入り' },
      { to: '/profile/listings', label: '出品中' },
      { to: '/profile/transactions', label: '取引中' },
      { to: '/profile/history', label: '閲覧履歴' },
    ],
  },
  {
    title: 'アカウント設定',
    links: [
      { to: '/profile/profile', label: 'プロフィール' },
      { to: '/profile/address', label: 'お届け先住所' },
      { to: '/profile/payment', label: '支払い方法' },
      { to: '/profile/settings', label: '各種設定' },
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
          {section.links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/profile'}
              className={({ isActive }) => `profile-sidebar-link${isActive ? ' active' : ''}`}
            >
              <span aria-hidden="true">{profileNavIcons[label]}</span>{label}
            </NavLink>
          ))}
        </section>
      ))}
      <button className="profile-sidebar-link profile-sidebar-logout" type="button" onClick={logout}>
        <span aria-hidden="true">{profileNavIcons['ログアウト']}</span>ログアウト
      </button>
    </nav>
  )
}

export default ProfileSidebar
