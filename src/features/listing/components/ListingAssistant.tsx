import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { chatAboutListing } from '../api/listing'
import type { ListingChatMessage } from '../api/listing'

type Props = {
  token: string
  title: string
  category: string
  condition: string
  description: string
  onClose(): void
}

const ListingAssistant = ({ token, title, category, condition, description, onClose }: Props) => {
  const [messages, setMessages] = useState<ListingChatMessage[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const messageListRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight })
  }, [messages, busy])

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const message = input.trim()
    if (!message || busy) return

    const nextMessages = [...messages, { role: 'user' as const, content: message }]
    setMessages(nextMessages)
    setInput('')
    setError('')
    setBusy(true)
    try {
      const result = await chatAboutListing({
        title,
        category,
        condition,
        description,
        history: messages.slice(-10),
        message,
      }, token)
      setMessages([...nextMessages, { role: 'assistant', content: result.reply }])
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'AIに接続できませんでした')
    } finally {
      setBusy(false)
    }
  }

  return (
    <aside className="listing-assistant" role="dialog" aria-label="出品アシスタント">
      <header>
        <div>
          <span className="section-kicker">LISTING ASSISTANT</span>
          <h2>AIに相談する</h2>
        </div>
        <button type="button" className="secondary-button" onClick={onClose} aria-label="AI相談を閉じる">閉じる</button>
      </header>
      <p className="listing-assistant-context">{title || '商品名未入力'} · {category || 'カテゴリ未選択'}</p>
      <div className="listing-assistant-messages" ref={messageListRef} role="log" aria-live="polite">
        <p className="listing-assistant-message assistant">
          商品の説明や価格の考え方について相談できます。出品フォームの内容を参考に回答します。
        </p>
        {messages.map((entry, index) => (
          <p className={`listing-assistant-message ${entry.role}`} key={`${entry.role}-${index}`}>{entry.content}</p>
        ))}
        {busy && <p className="listing-assistant-message assistant is-typing">考えています…</p>}
      </div>
      {error && <p className="page-error" role="alert">{error}</p>}
      <form onSubmit={(event) => void send(event)}>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={2000}
          placeholder="商品について質問する"
          aria-label="AIへの質問"
        />
        <button className="primary-button" type="submit" disabled={!input.trim() || busy}>送信</button>
      </form>
    </aside>
  )
}

export default ListingAssistant
