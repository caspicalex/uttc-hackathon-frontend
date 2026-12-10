import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Conversation, Message } from '../types'
import type { Product } from '../../products/types'
import type { RoleFilter } from '../utils/threadSelectors'
import ConversationEmptyState from './ConversationEmptyState'

type Props = {
  thread?: Conversation
  product?: Product
  messages: Message[]
  userId: string
  roleFilter: RoleFilter
  productFilter: string
  filteredCount: number
  totalThreadsCount: number
  busy: boolean
  refreshing: boolean
  onSend(text: string): Promise<boolean>
  onRefresh(): void
  onResetFilter(): void
}

const ConversationPanel = ({
  thread,
  product,
  messages,
  userId,
  roleFilter,
  productFilter,
  filteredCount,
  totalThreadsCount,
  busy,
  refreshing,
  onSend,
  onRefresh,
  onResetFilter,
}: Props) => {
  const [draft, setDraft] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.trim()) return
    const ok = await onSend(draft)
    if (ok) setDraft('')
  }

  return (
    <section className="conversation-panel" aria-label="選択中の会話">
      {thread ? (
        <>
          <header className="conversation-header">
            <div>
              <strong>{userId === thread.sellerId ? thread.buyerName : thread.sellerName}</strong>
              <small>{userId === thread.sellerId ? 'あなたの出品商品への問い合わせ' : 'この商品についての会話'}</small>
            </div>
            {product && <Link to={`/purchase/${product.id}`}>商品を見る ↗</Link>}
          </header>
          <div className="conversation-product">
            <img src={product?.imageUrl || '/placeholder.svg'} alt="" />
            <div><small>商品</small><strong>{product?.title ?? '商品情報を読み込めません'}</strong></div>
            {product && <b>¥{product.price.toLocaleString()}</b>}
          </div>
          <div className="conversation-messages" aria-live="polite">
            {messages.length === 0
              ? <p className="conversation-intro">商品について気になることや、発送・受け取りの相談をしてみましょう。</p>
              : messages.map((message) => (
                <article className={`chat-message${message.senderId === userId ? ' mine' : ''}`} key={message.id}>
                  <span>{message.senderName}</span>
                  <p>{message.text}</p>
                  <time>{new Date(message.createdAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
                </article>
              ))}
          </div>
          <form className="conversation-form" onSubmit={(event) => void handleSubmit(event)}>
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
              placeholder="メッセージを入力…"
              aria-label="メッセージ"
              required
            />
            <button className="primary-button" disabled={busy || !draft.trim()}>{busy ? '送信中…' : '送信'}</button>
          </form>
          <div className="conversation-status">
            <p className="polling-note">メッセージは約5分ごとに自動更新されます。</p>
            <button
              className="text-button conversation-refresh"
              type="button"
              disabled={refreshing}
              onClick={onRefresh}
            >
              {refreshing ? '更新中…' : '今すぐ更新'}
            </button>
          </div>
        </>
      ) : (
        <ConversationEmptyState
          roleFilter={roleFilter}
          productFilter={productFilter}
          filteredCount={filteredCount}
          totalThreadsCount={totalThreadsCount}
          onResetFilter={onResetFilter}
        />
      )}
    </section>
  )
}

export default ConversationPanel
