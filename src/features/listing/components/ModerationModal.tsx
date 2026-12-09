import type { SellFormState } from '../hooks/useSellForm'
import { uiIcons } from '../../../components/icons'

type Props = {
  form: SellFormState
}

const ETHICAL_VIOLATION_PATTERN = /(生き物|動物|ペット|生体|倫理|animal|pet|living|creature|犬|猫|鳥|魚|虫)/i

const isEthicalViolation = (category: string, reason: string) =>
  ETHICAL_VIOLATION_PATTERN.test(`${category} ${reason}`)

const ModerationModal = ({ form }: Props) => {
  const moderation = form.moderation
  if (!moderation || moderation.is_appropriate) return null

  const ethical = isEthicalViolation(moderation.violation_category, moderation.reason)

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal moderation-modal" role="dialog" aria-modal="true" aria-labelledby="moderation-title">
        <button type="button" className="modal-close" onClick={form.closeModeration} aria-label="警告を閉じる">×</button>
        <span
          className={`modal-icon ${ethical ? 'moderation-icon-ethical' : 'moderation-icon-danger'}`}
          aria-hidden="true"
        >
          {ethical ? uiIcons.pleadingFace : uiIcons.alertTriangle}
        </span>
        <h2 id="moderation-title">出品内容を確認してください</h2>
        <p className="modal-description">
          AIが「{moderation.violation_category || '要確認'}」に該当する可能性を検出しました。
          {moderation.reason && ` ${moderation.reason}`}
        </p>
        <p className="moderation-confidence">判定の確信度: {Math.round(moderation.confidence * 100)}%</p>
        {form.error && <p className="page-error" role="alert">{form.error}</p>}
        <div className="moderation-actions">
          <button type="button" className="secondary-button" onClick={form.reviewModeration}>内容を見直す</button>
          <button type="button" className="primary-button" disabled={form.busy} onClick={form.forcePublish}>
            {form.busy ? '出品中…' : '警告を理解して出品する'}
          </button>
        </div>
      </section>
    </div>
  )
}

export default ModerationModal
