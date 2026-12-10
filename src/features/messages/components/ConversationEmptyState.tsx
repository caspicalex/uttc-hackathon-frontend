import { Link } from 'react-router-dom'
import { bottomNavIcons } from '../../../components/icons'
import type { RoleFilter } from '../utils/threadSelectors'

type Props = {
  roleFilter: RoleFilter
  productFilter: string
  filteredCount: number
  totalThreadsCount: number
  onResetFilter(): void
}

const ConversationEmptyState = ({
  roleFilter,
  productFilter,
  filteredCount,
  totalThreadsCount,
  onResetFilter,
}: Props) => {
  const isSellerEmptyContext = roleFilter === 'seller' || Boolean(productFilter)

  return (
    <div className="conversation-placeholder">
      <span aria-hidden="true">{bottomNavIcons.messages}</span>
      {isSellerEmptyContext ? (
        <>
          <h2>{productFilter ? 'この商品へのメッセージはまだありません' : '出品商品へのメッセージはまだありません'}</h2>
          <p>購入希望者が商品ページから問い合わせたり、商品を購入すると、ここにスレッドが作成されてやり取りできます。</p>
          <div className="conversation-placeholder-actions">
            {productFilter && (
              <Link className="secondary-button" to={`/products/${productFilter}`}>商品詳細へ戻る</Link>
            )}
            {(productFilter || totalThreadsCount > 0) && (
              <button type="button" className="primary-button" onClick={onResetFilter}>
                すべての会話を表示
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <h2>{filteredCount ? '会話を選択してください' : '商品から会話を始めましょう'}</h2>
          <p>商品を開いただけでは会話は作成されません。商品一覧または商品詳細のメッセージボタンからスレッドを作り、最初のメッセージを送信してください。</p>
          {!filteredCount && <Link className="primary-button" to="/browse#items">商品を探してメッセージする</Link>}
        </>
      )}
    </div>
  )
}

export default ConversationEmptyState
