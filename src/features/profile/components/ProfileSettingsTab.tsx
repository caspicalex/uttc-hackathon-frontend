import { useState } from 'react'
import { applyTheme, getStoredTheme, type ThemePreference } from '../../../utils/theme'

type Props = {
  userId: string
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

const ProfileSettingsTab = ({ userId }: Props) => {
  const storageKey = `nook-notifications:${userId}`
  const [theme, setTheme] = useState<ThemePreference>(getStoredTheme)

  const handleThemeChange = (next: string) => {
    if (next === 'system' || next === 'light' || next === 'dark') {
      setTheme(next)
      applyTheme(next)
    }
  }

  const saveNotifications = (key: 'messages' | 'favorites', enabled: boolean) => {
    const current = readNotificationSettings(storageKey)
    localStorage.setItem(storageKey, JSON.stringify({ ...current, [key]: enabled }))
  }

  return (
    <section className="page-card profile-settings-card">
      <h3>外観</h3>
      <label className="settings-select-row">
        <span>外観テーマ</span>
        <select
          value={theme}
          aria-label="外観テーマ"
          onChange={(event) => handleThemeChange(event.target.value)}
        >
          <option value="system">システムに合わせる</option>
          <option value="light">ライトモード</option>
          <option value="dark">ダークモード</option>
        </select>
      </label>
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
    </section>
  )
}

export default ProfileSettingsTab
