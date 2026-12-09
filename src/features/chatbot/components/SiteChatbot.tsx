import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { bottomNavIcons, uiIcons } from '../../../components/icons'
import {
  sendSiteChatMessage,
  type SiteChatAction,
  type SiteChatHistoryItem,
} from '../api/chatbot'
import '../chatbot.css'

type ChatEntry = {
  id: string
  role: 'user' | 'assistant'
  content: string
  action?: SiteChatAction | null
}

const HIDDEN_PATHS = new Set(['/sell', '/login', '/register'])

const QUICK_QUESTIONS = [
  '出品のやり方を教えて',
  '出品禁止のものやAIチェックは？',
  'メッセージはどこで確認できる？',
]

const SiteChatbot = () => {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [entries, setEntries] = useState<ChatEntry[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const listRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open || !listRef.current) return
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [entries, busy, open])

  if (HIDDEN_PATHS.has(pathname)) return null

  const submitMessage = async (rawText: string) => {
    const text = rawText.trim()
    if (!text || busy) return

    const history: SiteChatHistoryItem[] = entries.slice(-10).map(({ role, content }) => ({
      role,
      content,
    }))
    const userEntry: ChatEntry = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
    }
    setEntries((current) => [...current, userEntry])
    setDraft('')
    setBusy(true)
    setError('')

    try {
      const result = await sendSiteChatMessage(text, history)
      setEntries((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          content: result.reply,
          action: result.action ?? null,
        },
      ])
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '案内ボットに接続できませんでした')
    } finally {
      setBusy(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submitMessage(draft)
  }

  const handleActionClick = (path: string) => {
    setOpen(false)
    navigate(path)
  }

  return (
    <div className="site-chatbot">
      {open && (
        <section className="site-chatbot-panel" role="dialog" aria-label="nook 案内アシスタント">
          <header className="site-chatbot-header">
            <div className="site-chatbot-title">
              <span className="site-chatbot-badge" aria-hidden="true">{uiIcons.sparkles}</span>
              <div>
                <h2>nook 案内アシスタント</h2>
                <small>使い方や機能をご案内します</small>
              </div>
            </div>
            <button
              type="button"
              className="site-chatbot-close"
              aria-label="案内チャットを閉じる"
              onClick={() => setOpen(false)}
            >
              ×
            </button>
          </header>

          <div className="site-chatbot-messages" ref={listRef} aria-live="polite">
            <div className="site-chatbot-welcome">
              <p>こんにちは！nook の使い方、出品・購入の流れ、メッセージの確認方法など、気になることを聞いてください。</p>
              {entries.length === 0 && (
                <div className="site-chatbot-suggestions">
                  {QUICK_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      disabled={busy}
                      onClick={() => void submitMessage(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {entries.map((entry) => (
              <div key={entry.id} className={`site-chatbot-item ${entry.role}`}>
                <p className="site-chatbot-bubble">{entry.content}</p>
                {entry.role === 'assistant' && entry.action && (
                  <button
                    type="button"
                    className="site-chatbot-action"
                    onClick={() => handleActionClick(entry.action!.path)}
                  >
                    {entry.action.label} →
                  </button>
                )}
              </div>
            ))}

            {busy && <p className="site-chatbot-typing">回答を作成しています…</p>}
            {error && <p className="page-error site-chatbot-error" role="alert">{error}</p>}
          </div>

          <form className="site-chatbot-form" onSubmit={handleSubmit}>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={1000}
              placeholder="使い方や機能について質問…"
              aria-label="案内アシスタントへの質問"
              disabled={busy}
              required
            />
            <button className="primary-button" type="submit" disabled={busy || !draft.trim()}>
              送信
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`site-chatbot-fab${open ? ' is-open' : ''}`}
        aria-label={open ? '案内チャットを閉じる' : '使い方・AI案内チャットを開く'}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span aria-hidden="true">{open ? '×' : bottomNavIcons['メッセージ']}</span>
        {!open && <small>AI案内</small>}
      </button>
    </div>
  )
}

export default SiteChatbot
