import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '../../products/types'
import { ProfileProductList } from './ProfileProductList'

type Props = {
  transactionProducts: Product[]
  activeTransactionsCount: number
  soldPurchasesCount: number
}

const ProfileTransactionsTab = ({
  transactionProducts,
  activeTransactionsCount,
  soldPurchasesCount,
}: Props) => {
  const [filter, setFilter] = useState<'all' | 'in_transaction' | 'sold'>('all')
  const filtered = filter === 'all'
    ? transactionProducts
    : transactionProducts.filter((product) => product.status === filter)

  return (
    <section className="profile-tab-stack">
      <div className="transaction-tabs" role="group" aria-label="取引商品の絞り込み">
        <button
          type="button"
          className={filter === 'all' ? 'active' : ''}
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          すべて <span>{transactionProducts.length}</span>
        </button>
        <button
          type="button"
          className={filter === 'in_transaction' ? 'active' : ''}
          aria-pressed={filter === 'in_transaction'}
          onClick={() => setFilter('in_transaction')}
        >
          取引中 <span>{activeTransactionsCount}</span>
        </button>
        <button
          type="button"
          className={filter === 'sold' ? 'active' : ''}
          aria-pressed={filter === 'sold'}
          onClick={() => setFilter('sold')}
        >
          購入済み <span>{soldPurchasesCount}</span>
        </button>
      </div>
      <ProfileProductList products={filtered} empty="この状態の商品はありません。" showStatus />
      <Link className="profile-message-panel" to="/messages"><strong>取引メッセージ</strong><span>一覧を見る →</span></Link>
    </section>
  )
}

export default ProfileTransactionsTab
