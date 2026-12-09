import type { SellFormState } from '../hooks/useSellForm'
import { formatModerationReason, isEthicalViolation } from '../utils/moderation'
import pienSvg from '../../../assets/pien.svg'
import warningSvg from '../../../assets/warning.svg'

type Props = {
  form: SellFormState
}

const ModerationModal = ({ form }: Props) => {
  const moderation = form.moderation
  if (!moderation || moderation.is_appropriate) return null

  const ethical = isEthicalViolation(moderation.violation_category, moderation.reason)
  const reason = formatModerationReason(moderation.reason)
  const isDraftCheck = form.step === 1

  return (
    <div className="modal-backdrop" role="presentation">
      <section className="modal moderation-modal" role="dialog" aria-modal="true" aria-labelledby="moderation-title">
        <button type="button" className="modal-close" onClick={form.closeModeration} aria-label="警告を閉じる">×</button>
        <div className={`moderation-hero ${ethical ? 'is-ethical' : 'is-danger'}`} aria-hidden="true">
          <img
            src={ethical ? pienSvg : warningSvg}
            alt=""
            className="moderation-hero-image"
          />
        </div>
        <h2 id="moderation-title">出品内容を確認してください</h2>
        <p className="modal-description">
          AIが「{moderation.violation_category || '要確認'}」に該当する可能性を検出しました。
          {reason && ` ${reason}`}
        </p>
        <p className="moderation-confidence">判定の確信度: {Math.round(moderation.confidence * 100)}%</p>
        {form.error && <p className="page-error" role="alert">{form.error}</p>}
        <div className="moderation-actions">
          {isDraftCheck ? (
            <>
              <button type="button" className="secondary-button" onClick={form.closeModeration}>このまま入力を続ける</button>
              <button type="button" className="primary-button" onClick={form.reviewModeration}>内容を見直す</button>
            </>
          ) : (
            <>
              <button type="button" className="secondary-button" onClick={form.reviewModeration}>内容を見直す</button>
              <button type="button" className="primary-button" disabled={form.busy} onClick={form.forcePublish}>
                {form.busy ? '出品中…' : '警告を理解して出品する'}
              </button>
            </>
          )}
        </div>
      </section>
    </div>
  )
}

export default ModerationModal
