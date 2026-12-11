import { useEffect, useState } from 'react'
import { getSession } from '../../../utils/session'
import { showToast } from '../../../utils/toast'
import { applyTheme, getStoredTheme, type ThemePreference } from '../../../utils/theme'
import {
  defaultUserPreferences,
  getUserPreferences,
  updateUserPreferences,
  type PolicyChoice,
  type UserPreferences,
} from '../api/preferences'
import SellerPolicyBadges from './SellerPolicyBadges'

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
  const [prefs, setPrefs] = useState<UserPreferences>(defaultUserPreferences)
  const [loading, setLoading] = useState(Boolean(token))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!token) return
    let active = true
    getUserPreferences(token)
      .then((res) => {
        if (active) setPrefs({ ...defaultUserPreferences, ...res })
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false)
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

  const patchPreferences = async (patch: Partial<UserPreferences>, toastMessage: string) => {
    if (!token) return
    const previous = prefs
    const optimistic = { ...prefs, ...patch }
    setPrefs(optimistic)
    setSaving(true)
    try {
      const updated = await updateUserPreferences(patch, token)
      setPrefs({ ...defaultUserPreferences, ...updated })
      showToast(toastMessage)
    } catch {
      setPrefs(previous)
      showToast('設定を保存できませんでした', 'error')
    } finally {
      setSaving(false)
    }
  }

  const saveAiNotes = async () => {
    await patchPreferences(
      {
        aiScheduleNote: prefs.aiScheduleNote,
        aiFaqNote: prefs.aiFaqNote,
      },
      'AI自動応答のスケジュール・FAQメモを保存しました',
    )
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

      <h3>プロフィールバッジ設定</h3>
      <p className="profile-settings-note">
        設定した内容は出品者プロフィールや商品ページにバッジ表示され、出品時の説明文作成にも自動反映されます。
      </p>
      <label className="notification-option">
        <span>ペットなし（青いバッジを表示）</span>
        <input
          type="checkbox"
          checked={prefs.noPets}
          disabled={loading || saving}
          onChange={(event) => void patchPreferences(
            { noPets: event.target.checked },
            event.target.checked ? '「ペットなし」バッジを表示にしました' : '「ペットなし」バッジを非表示にしました',
          )}
        />
      </label>
      <label className="notification-option">
        <span>喫煙者なし（青いバッジを表示）</span>
        <input
          type="checkbox"
          checked={prefs.nonSmoker}
          disabled={loading || saving}
          onChange={(event) => void patchPreferences(
            { nonSmoker: event.target.checked },
            event.target.checked ? '「喫煙者なし」バッジを表示にしました' : '「喫煙者なし」バッジを非表示にしました',
          )}
        />
      </label>
      <label className="settings-select-row">
        <span>即購入ポリシー</span>
        <select
          value={prefs.instantBuyPolicy}
          aria-label="即購入ポリシー"
          disabled={loading || saving}
          onChange={(event) => void patchPreferences(
            { instantBuyPolicy: event.target.value as PolicyChoice },
            '即購入ポリシーを更新しました',
          )}
        >
          <option value="unset">未回答（バッジなし）</option>
          <option value="ok">即購入OK（青バッジ）</option>
          <option value="ng">即購入NG（赤バッジ）</option>
        </select>
      </label>
      <label className="settings-select-row">
        <span>値下げ交渉ポリシー</span>
        <select
          value={prefs.priceNegotiationPolicy}
          aria-label="値下げ交渉ポリシー"
          disabled={loading || saving}
          onChange={(event) => void patchPreferences(
            { priceNegotiationPolicy: event.target.value as PolicyChoice },
            '値下げ交渉ポリシーを更新しました',
          )}
        >
          <option value="unset">未回答（バッジなし）</option>
          <option value="ok">値下げOK（青バッジ）</option>
          <option value="ng">値下げNG（赤バッジ）</option>
        </select>
      </label>
      <div className="profile-badge-preview">
        <span className="profile-badge-preview-label">表示プレビュー</span>
        <div className="seller-badges-row">
          <SellerPolicyBadges
            noPets={prefs.noPets}
            nonSmoker={prefs.nonSmoker}
            instantBuyPolicy={prefs.instantBuyPolicy}
            priceNegotiationPolicy={prefs.priceNegotiationPolicy}
          />
          {!prefs.noPets &&
            !prefs.nonSmoker &&
            prefs.instantBuyPolicy === 'unset' &&
            prefs.priceNegotiationPolicy === 'unset' && (
              <span className="profile-settings-note">現在表示されるバッジはありません</span>
            )}
        </div>
      </div>

      <h3>DM AI自動応答</h3>
      <p className="profile-settings-note">
        オンにすると、あなた宛にDMが届いた際、AIが商品情報・公開ポリシー・許可済みの日程情報をもとに自動で一次返信します。
      </p>
      <label className="notification-option">
        <span>AI自動応答モードを有効にする</span>
        <input
          type="checkbox"
          checked={prefs.aiAutoReplyEnabled}
          disabled={loading || saving}
          onChange={(event) => void patchPreferences(
            { aiAutoReplyEnabled: event.target.checked },
            event.target.checked ? 'DM AI自動応答をオンにしました' : 'DM AI自動応答をオフにしました',
          )}
        />
      </label>
      <label className="notification-option">
        <span>自分の発送・対応日程の発信をAIに許可する</span>
        <input
          type="checkbox"
          checked={prefs.aiShareScheduleEnabled}
          disabled={loading || saving || !prefs.aiAutoReplyEnabled}
          onChange={(event) => void patchPreferences(
            { aiShareScheduleEnabled: event.target.checked },
            event.target.checked ? '日程情報の発信を許可しました' : '日程情報の発信をオフにしました',
          )}
        />
      </label>
      <div className="settings-ai-notes">
        <label>
          <span>発送・返信スケジュール（日程メモ）</span>
          <textarea
            rows={2}
            maxLength={500}
            value={prefs.aiScheduleNote}
            disabled={loading || saving}
            placeholder="例：平日は19時以降に返信・発送対応しています。土日は午前中に発送可能です。"
            onChange={(event) => setPrefs((current) => ({ ...current, aiScheduleNote: event.target.value }))}
          />
        </label>
        <label>
          <span>よくある質問への回答メモ</span>
          <textarea
            rows={2}
            maxLength={500}
            value={prefs.aiFaqNote}
            disabled={loading || saving}
            placeholder="例：防水対策のうえ丁寧に梱包して発送します。まとめ買いは少しお値引き可能です。"
            onChange={(event) => setPrefs((current) => ({ ...current, aiFaqNote: event.target.value }))}
          />
        </label>
        <button
          type="button"
          className="secondary-button settings-save-button"
          disabled={loading || saving}
          onClick={() => void saveAiNotes()}
        >
          {saving ? '保存中…' : 'スケジュール・FAQメモを保存'}
        </button>
      </div>

      <h3>プライバシー</h3>
      <label className="notification-option">
        <span>メッセージの既読を相手に伝える</span>
        <input
          type="checkbox"
          checked={prefs.sendReadReceipts}
          disabled={loading || saving}
          onChange={(event) => void patchPreferences(
            { sendReadReceipts: event.target.checked },
            event.target.checked ? '既読通知をオンにしました' : '既読通知をオフにしました',
          )}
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
