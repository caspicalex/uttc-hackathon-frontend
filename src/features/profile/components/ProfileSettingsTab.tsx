import { useEffect, useState } from 'react'
import { apiRequest } from '../../../utils/apiClient'
import { getSession } from '../../../utils/session'
import { showToast } from '../../../utils/toast'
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
  const token = getSession()?.token ?? ''
  const [theme, setTheme] = useState<ThemePreference>(getStoredTheme)
  const [sendReadReceipts, setSendReadReceipts] = useState(true)
  const [readReceiptLoading, setReadReceiptLoading] = useState(Boolean(token))
  const [readReceiptSaving, setReadReceiptSaving] = useState(false)

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest<{ sendReadReceipts: boolean }>('/api/me/preferences', {}, token)
      .then((res) => {
        if (active) setSendReadReceipts(res.sendReadReceipts)
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReadReceiptLoading(false)
      })
    return () => { active = false }
  }, [token])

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

  const handleReadReceiptsChange = async (enabled: boolean) => {
    if (!token) return
    const previous = sendReadReceipts
    setSendReadReceipts(enabled)
    setReadReceiptSaving(true)
    try {
      await apiRequest<{ sendReadReceipts: boolean }>('/api/me/preferences', {
        method: 'PUT',
        body: JSON.stringify({ sendReadReceipts: enabled }),
      }, token)
      showToast(enabled ? '既読通知をオンにしました' : '既読通知をオフにしました')
    } catch {
      setSendReadReceipts(previous)
      showToast('既読設定を保存できませんでした', 'error')
    } finally {
      setReadReceiptSaving(false)
    }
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
      <h3>プライバシー</h3>
      <label className="notification-option">
        <span>メッセージの既読を相手に伝える</span>
        <input
          type="checkbox"
          checked={sendReadReceipts}
          disabled={readReceiptLoading || readReceiptSaving}
          onChange={(event) => void handleReadReceiptsChange(event.target.checked)}
        />
      </label>
      <p className="profile-settings-note">
        オフにすると、あなたがメッセージを開いても相手の画面に「既読」と表示されなくなります。
      </p>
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
