import { NavLink, useNavigate } from 'react-router-dom'
import { profileNavIcons, type ProfileNavIconKey } from '../../../components/icons'
import { clearSession } from '../../../utils/session'

const sections: {
  title: string
  links: { to: string; label: string; iconKey: ProfileNavIconKey }[]
}[] = [
  {
    title: 'マイページ',
    links: [
      { to: '/profile', label: 'マイページトップ', iconKey: 'overview' },
      { to: '/profile/favorites', label: 'お気に入り', iconKey: 'favorites' },
      { to: '/profile/listings', label: '出品中', iconKey: 'listings' },
      { to: '/profile/transactions', label: '取引中', iconKey: 'transactions' },
      { to: '/profile/history', label: '閲覧履歴', iconKey: 'history' },
    ],
  },
  {
    title: 'アカウント設定',
    links: [
      { to: '/profile/profile', label: 'プロフィール', iconKey: 'profile' },
      { to: '/profile/address', label: 'お届け先住所', iconKey: 'address' },
      { to: '/profile/payment', label: '支払い方法', iconKey: 'payment' },
      { to: '/profile/settings', label: '各種設定', iconKey: 'settings' },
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
          {section.links.map(({ to, label, iconKey }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/profile'}
              className={({ isActive }) => `profile-sidebar-link${isActive ? ' active' : ''}`}
            >
              <span aria-hidden="true">{profileNavIcons[iconKey]}</span>{label}
            </NavLink>
          ))}
        </section>
      ))}
      <button className="profile-sidebar-link profile-sidebar-logout" type="button" onClick={logout}>
        <span aria-hidden="true">{profileNavIcons.logout}</span>ログアウト
      </button>
    </nav>
  )
}

export default ProfileSidebar
