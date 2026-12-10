import { useState } from 'react'
import { uiIcons } from '../../../components/icons'
import { applyTheme, getStoredTheme, type ThemeMode } from '../../../utils/theme'

type Props = {
  userId: string
  onSignOut(): void
}

const readNotificationSettings = (storageKey: string): { messages: boolean; favorites: boolean } => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    if (typeof value !== 'object' || value === null) return { messages: true, favorites: true }
    return {
      messages: !('messages' in value) || value.messages !== false,
      favorites: !('favorites' in value) || value.favorites !== false,
    }
  } catch {
    return { messages: true, favorites: true }
  }
}

const NotificationOption = ({
  storageKey,
  setting,
  label,
  onSave,
}: {
  storageKey: string
  setting: 'messages' | 'favorites'
  label: string
  onSave(key: 'messages' | 'favorites', enabled: boolean): void
}) => {
  const [enabled, setEnabled] = useState(() => readNotificationSettings(storageKey)[setting])
  return (
    <label className="notification-option">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={enabled}
        onChange={(event) => {
          setEnabled(event.target.checked)
          onSave(setting, event.target.checked)
        }}
      />
    </label>
  )
}

const ProfileSettingsTab = ({ userId, onSignOut }: Props) => {
  const storageKey = `nook-notifications:${userId}`
  const [theme, setTheme] = useState<ThemeMode>(getStoredTheme)

  const selectTheme = (next: ThemeMode) => {
    setTheme(next)
    applyTheme(next)
  }

  const saveNotifications = (key: 'messages' | 'favorites', enabled: boolean) => {
    const current = readNotificationSettings(storageKey)
    localStorage.setItem(storageKey, JSON.stringify({ ...current, [key]: enabled }))
  }

  return (
    <section className="page-card profile-settings-card">
      <div className="theme-setting-section">
        <h3>外観テーマ</h3>
        <div className="theme-toggle-group" role="group" aria-label="外観テーマの選択">
          <button
            type="button"
            className={`theme-toggle-button${theme === 'light' ? ' active' : ''}`}
            aria-pressed={theme === 'light'}
            onClick={() => selectTheme('light')}
          >
            <span aria-hidden="true">{uiIcons.sun}</span>
            ライトモード
          </button>
          <button
            type="button"
            className={`theme-toggle-button${theme === 'dark' ? ' active' : ''}`}
            aria-pressed={theme === 'dark'}
            onClick={() => selectTheme('dark')}
          >
            <span aria-hidden="true">{uiIcons.moon}</span>
            ダークモード
          </button>
        </div>
      </div>
      <h3>通知設定</h3>
      <NotificationOption
        storageKey={storageKey}
        setting="messages"
        label="メッセージの通知"
        onSave={saveNotifications}
      />
      <NotificationOption
        storageKey={storageKey}
        setting="favorites"
        label="お気に入り商品の更新通知"
        onSave={saveNotifications}
      />
      <div className="profile-signout">
        <span>このアカウントからログアウトします。</span>
        <button className="secondary-button" type="button" onClick={onSignOut}>ログアウト</button>
      </div>
    </section>
  )
}

export default ProfileSettingsTab
