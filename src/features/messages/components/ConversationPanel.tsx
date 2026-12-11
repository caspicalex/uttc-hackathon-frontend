import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import InfoTooltip from '../../../components/InfoTooltip'
import type { Conversation, Message, MessageReaction } from '../types'
import type { Product } from '../../products/types'
import type { RoleFilter } from '../utils/threadSelectors'
import ConversationEmptyState from './ConversationEmptyState'

const REACTION_EMOJIS = ['👍', '❤️', '😊', '😂', '😮', '🙏'] as const

const groupReactions = (reactions: MessageReaction[], userId: string) => {
  const counts = new Map<string, { emoji: string; count: number; reactedByMe: boolean }>()
  for (const reaction of reactions) {
    const existing = counts.get(reaction.emoji)
    if (existing) {
      existing.count += 1
      if (reaction.userId === userId) existing.reactedByMe = true
    } else {
      counts.set(reaction.emoji, {
        emoji: reaction.emoji,
        count: 1,
        reactedByMe: reaction.userId === userId,
      })
    }
  }
  return Array.from(counts.values())
}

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
  onToggleReaction(messageId: string, emoji: string): Promise<void>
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
  onToggleReaction,
  onRefresh,
  onResetFilter,
}: Props) => {
  const [draft, setDraft] = useState('')
  const [openPickerId, setOpenPickerId] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!draft.trim()) return
    const ok = await onSend(draft)
    if (ok) setDraft('')
  }

  const handleSelectReaction = (messageId: string, emoji: string) => {
    setOpenPickerId(null)
    void onToggleReaction(messageId, emoji)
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
              : messages.map((message) => {
                const isMine = message.senderId === userId
                const grouped = groupReactions(message.reactions ?? [], userId)
                const myReaction = message.reactions?.find((r) => r.userId === userId)?.emoji ?? ''
                const pickerOpen = openPickerId === message.id
                return (
                  <article className={`chat-message${isMine ? ' mine' : ''}`} key={message.id}>
                    <span>{message.senderName}</span>
                    <div className="chat-message-row">
                      <p className="chat-bubble-body">{message.text}</p>
                      {!isMine && (
                        <div className="chat-reaction-anchor">
                          <button
                            type="button"
                            className={`chat-react-trigger${pickerOpen ? ' is-open' : ''}`}
                            aria-label="リアクションを追加"
                            aria-expanded={pickerOpen}
                            title="リアクション"
                            onClick={() => setOpenPickerId((current) => current === message.id ? null : message.id)}
                          >
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <circle cx="12" cy="12" r="9" />
                              <path d="M8.5 14.5s1.3 1.8 3.5 1.8 3.5-1.8 3.5-1.8" />
                              <circle cx="9.2" cy="10" r="0.8" fill="currentColor" stroke="none" />
                              <circle cx="14.8" cy="10" r="0.8" fill="currentColor" stroke="none" />
                            </svg>
                          </button>
                          {pickerOpen && (
                            <div className="chat-reaction-picker" role="menu" aria-label="リアクションを選択">
                              {REACTION_EMOJIS.map((emoji) => (
                                <button
                                  key={emoji}
                                  type="button"
                                  role="menuitem"
                                  className={myReaction === emoji ? 'selected' : ''}
                                  aria-label={`${emoji}でリアクション`}
                                  onClick={() => handleSelectReaction(message.id, emoji)}
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {grouped.length > 0 && (
                      <div className="chat-reactions" aria-label="リアクション一覧">
                        {grouped.map(({ emoji, count, reactedByMe }) => (
                          isMine ? (
                            <span
                              key={emoji}
                              className="chat-reaction-pill is-readonly"
                              aria-label={`${emoji}のリアクション`}
                            >
                              <span>{emoji}</span>
                              {count > 1 && <b>{count}</b>}
                            </span>
                          ) : (
                            <button
                              key={emoji}
                              type="button"
                              className={`chat-reaction-pill${reactedByMe ? ' is-mine' : ''}`}
                              aria-pressed={reactedByMe}
                              title={reactedByMe ? 'タップしてリアクションを取り消す' : `${emoji}でリアクション`}
                              onClick={() => handleSelectReaction(message.id, emoji)}
                            >
                              <span>{emoji}</span>
                              {count > 1 && <b>{count}</b>}
                            </button>
                          )
                        ))}
                      </div>
                    )}
                    <div className="chat-message-meta">
                      {isMine && message.readAt && <b className="chat-read-badge">既読</b>}
                      <time>{new Date(message.createdAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
                    </div>
                  </article>
                )
              })}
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
            <InfoTooltip
              label="メッセージの自動更新について"
              text="メッセージは約5分ごとに自動更新されます。別タブから戻った際も最新化されます。"
              placement="top"
              align="right"
            />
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
