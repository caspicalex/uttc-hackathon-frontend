import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { getSession } from '../../../utils/session'
import ListingAssistant from '../components/ListingAssistant'
import ListingFormStep from '../components/ListingFormStep'
import ListingReviewStep from '../components/ListingReviewStep'
import ModerationModal from '../components/ModerationModal'
import { useSellForm } from '../hooks/useSellForm'
import '../listing.css'

const SellPage = () => {
  const session = getSession()
  const form = useSellForm(session)
  const [assistantOpen, setAssistantOpen] = useState(false)

  return (
    <PageFrame eyebrow="PASS IT ON" title="新しい持ち主を見つけよう" description="商品のことを教えてください。Geminiが説明文づくりもお手伝いします。">
      {!session ? (
        <div className="page-card sign-in-prompt">
          <h2>出品にはログインが必要です</h2>
          <p>アカウントを作成すると、商品の出品や購入者とのメッセージが利用できます。</p>
          <Link className="primary-button" to="/login" state={{ from: '/sell' }}>ログインして続ける</Link>
        </div>
      ) : (
        <div className={`sell-layout${assistantOpen ? ' with-assistant' : ''}`}>
          <form className="standalone-form sell-form" onSubmit={form.submit}>
            <ol className="listing-steps" aria-label="出品の進行状況">
              <li className={form.step === 1 ? 'current' : 'done'} aria-current={form.step === 1 ? 'step' : undefined}>
                <span className="listing-step-indicator" aria-hidden="true">{form.step > 1 ? '✓' : '1'}</span>
                <span className="listing-step-label">情報登録</span>
              </li>
              <li className={form.step === 2 ? 'current' : ''} aria-current={form.step === 2 ? 'step' : undefined}>
                <span className="listing-step-indicator" aria-hidden="true">2</span>
                <span className="listing-step-label">内容確認</span>
              </li>
            </ol>
            {form.step === 1
              ? <ListingFormStep form={form} assistantOpen={assistantOpen} onToggleAssistant={() => setAssistantOpen((open) => !open)} />
              : <ListingReviewStep form={form} />}
            {form.error && <p className="page-error" role="alert">{form.error}</p>}
            <button className="primary-button form-primary" disabled={form.busy || form.aiBusy}>
              {form.busy ? '確認・出品中…' : form.step === 1 ? '内容を確認する →' : 'AIチェックして出品する'}
            </button>
          </form>
          {assistantOpen && (
            <aside className="sell-assistant-pane">
              <ListingAssistant
                token={session.token}
                title={form.draft.title}
                category={form.draft.category}
                condition={form.draft.condition}
                description={form.draft.description}
                onClose={() => setAssistantOpen(false)}
              />
            </aside>
          )}
        </div>
      )}
      <ModerationModal form={form} />
    </PageFrame>
  )
}

export default SellPage
