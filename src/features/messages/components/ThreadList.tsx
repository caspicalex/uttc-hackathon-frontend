import { Link } from 'react-router-dom'
import type { Conversation } from '../types'
import type { Product } from '../../products/types'
import { isConversationUnread } from '../../../utils/messageReadState'
import type { RoleFilter, ThreadRoleCounts } from '../utils/threadSelectors'
import type { MessagesParamUpdate } from '../hooks/useMessagesParams'

type Props = {
  threads: Conversation[]
  totalThreadsCount: number
  counts: ThreadRoleCounts
  productMap: Map<string, Product>
  userId: string
  activeConversationId: string
  roleFilter: RoleFilter
  productFilter: string
  loading: boolean
  onUpdateParams(next: MessagesParamUpdate): void
}

const ThreadList = ({
  threads,
  totalThreadsCount,
  counts,
  productMap,
  userId,
  activeConversationId,
  roleFilter,
  productFilter,
  loading,
  onUpdateParams,
}: Props) => {
  const filteredProduct = productFilter ? productMap.get(productFilter) : undefined
  const isSellerEmptyContext = roleFilter === 'seller' || Boolean(productFilter)

  return (
    <aside className="thread-list" aria-label="会話一覧">
      <h2>会話一覧 <span>{threads.length}</span></h2>
      <div className="thread-role-tabs" role="tablist" aria-label="会話の絞り込み">
        <button
          type="button"
          role="tab"
          aria-selected={roleFilter === 'all'}
          className={roleFilter === 'all' ? 'active' : ''}
          onClick={() => onUpdateParams({ role: 'all', conversationId: '' })}
        >
          すべて <span>{counts.all}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={roleFilter === 'seller'}
          className={roleFilter === 'seller' ? 'active' : ''}
          onClick={() => onUpdateParams({ role: 'seller', conversationId: '' })}
        >
          出品商品 <span>{counts.seller}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={roleFilter === 'buyer'}
          className={roleFilter === 'buyer' ? 'active' : ''}
          onClick={() => onUpdateParams({ role: 'buyer', conversationId: '' })}
        >
          購入・相談 <span>{counts.buyer}</span>
        </button>
      </div>

      {productFilter && (
        <div className="thread-product-filter">
          <span>対象商品: <strong>{filteredProduct?.title ?? '選択中の商品'}</strong></span>
          <button
            type="button"
            className="text-button"
            onClick={() => onUpdateParams({ productId: '', conversationId: '' })}
          >
            すべて表示
          </button>
        </div>
      )}

      <div className="thread-list-items">
        {loading && <p className="thread-empty">読み込み中…</p>}
        {!loading && threads.length === 0 && (
          <div className="thread-empty thread-empty-action">
            {isSellerEmptyContext ? (
              <>
                <p>
                  {productFilter
                    ? 'この商品への購入希望者からのメッセージはまだありません。問い合わせや購入があるとここに表示されます。'
                    : '出品商品への購入希望者からのメッセージはまだありません。'}
                </p>
                {(productFilter || totalThreadsCount > 0) && (
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => onUpdateParams({ productId: '', role: 'all', conversationId: '' })}
                  >
                    すべての会話を表示
                  </button>
                )}
              </>
            ) : (
              <>
                <p>会話は商品ごとに作成されます。商品を開いただけでは始まらないため、商品一覧の「メッセージする」から出品者に連絡してください。</p>
                <Link className="secondary-button" to="/browse#items">商品を探す</Link>
              </>
            )}
          </div>
        )}

        {threads.map((thread) => {
          const item = productMap.get(thread.productId)
          const isSellerThread = userId === thread.sellerId
          const otherName = isSellerThread ? thread.buyerName : thread.sellerName
          const unread = isConversationUnread(thread, userId)
          return (
            <button
              className={`thread-option${thread.id === activeConversationId ? ' selected' : ''}${unread ? ' unread' : ''}`}
              key={thread.id}
              onClick={() => onUpdateParams({ conversationId: thread.id })}
            >
              <span className="thread-avatar">{otherName.slice(0, 1)}</span>
              <span className="thread-summary">
                <strong>
                  {otherName}
                  <em className={`thread-role-badge ${isSellerThread ? 'seller' : 'buyer'}`}>
                    {isSellerThread ? '出品' : '購入'}
                  </em>
                  {unread && <i className="thread-unread-dot" aria-label="未読" />}
                </strong>
                <small>{item?.title ?? '商品'}</small>
                <small className="thread-last">{thread.messages.at(-1)?.text ?? '会話を始めましょう'}</small>
              </span>
            </button>
          )
        })}
      </div>
    </aside>
  )
}

export default ThreadList
