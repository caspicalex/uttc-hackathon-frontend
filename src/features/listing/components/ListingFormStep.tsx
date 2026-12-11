import { useState } from 'react'
import ImagePicker from './ImagePicker'
import PriceHistogram from './PriceHistogram'
import type { SellFormState } from '../hooks/useSellForm'
import { getCategoryWorkflow } from '../data/descriptionWorkflow'
import { getSubcategories, productCategories } from '../../products/data/categories'
import { uiIcons } from '../../../components/icons'

const conditions = ['新品、未使用', '未使用に近い', '目立った傷や汚れなし', 'やや傷や汚れあり']

type Props = {
  form: SellFormState
  assistantOpen: boolean
  onToggleAssistant(): void
}

const ListingFormStep = ({ form, assistantOpen, onToggleAssistant }: Props) => {
  const subcategories = getSubcategories(form.draft.category)
  const workflow = getCategoryWorkflow(form.draft.category, form.draft.subcategory)
  const basicFields = workflow.fields.filter((f) => f.group === 'basic')
  const conditionFields = workflow.fields.filter((f) => f.group === 'condition')
  const measurementFields = workflow.fields.filter((f) => f.group === 'measurements')
  const extraFields = workflow.fields.filter((f) => f.group === 'extra')

  const workflowSteps = [
    { id: 'basic', label: '1. 基本情報' },
    { id: 'condition', label: '2. 状態・使用感' },
    ...(measurementFields.length > 0 ? [{ id: 'measurements', label: '3. 実寸・サイズ' }] : []),
    { id: 'extra', label: `${measurementFields.length > 0 ? '4' : '3'}. 梱包・その他` },
  ] as const

  const [workflowStepIndex, setWorkflowStepIndex] = useState(0)
  const [showAllWorkflowSteps, setShowAllWorkflowSteps] = useState(false)
  const safeStepIndex = Math.min(workflowStepIndex, workflowSteps.length - 1)
  const activeStepId = workflowSteps[safeStepIndex]?.id ?? 'basic'

  const isStepVisible = (stepId: string) => showAllWorkflowSteps || activeStepId === stepId

  return (
    <>
      <label>商品名<input value={form.draft.title} onChange={(event) => form.updateDraft('title', event.target.value)} required maxLength={100} placeholder="例：ユニクロ ウルトラライトダウンジャケット / 書名など" /></label>
      <div className="standalone-columns">
        <label>カテゴリ<select value={form.draft.category} onChange={(event) => { form.updateDraft('category', event.target.value); setWorkflowStepIndex(0) }} required><option value="" disabled>選択してください</option>{productCategories.map((value) => <option key={value}>{value}</option>)}</select></label>
        <label>サブカテゴリ<select value={form.draft.subcategory} onChange={(event) => { form.updateDraft('subcategory', event.target.value); setWorkflowStepIndex(0) }} required disabled={subcategories.length === 0}><option value="" disabled>{subcategories.length ? '選択してください' : '先にカテゴリを選択'}</option>{subcategories.map((value) => <option key={value}>{value}</option>)}</select></label>
      </div>
      <label>商品の状態<select value={form.draft.condition} onChange={(event) => form.updateDraft('condition', event.target.value)}>{conditions.map((value) => <option key={value}>{value}</option>)}</select></label>
      {form.draft.category && <PriceHistogram histogram={form.histogram} loading={form.histogramLoading} error={form.histogramError} />}
      <label>価格（円）<input type="number" min="1" max="10000000" value={form.draft.price} onChange={(event) => form.updateDraft('price', event.target.value)} required placeholder="3000" /></label>
      <ImagePicker
        files={form.imageFiles}
        imageUrls={form.imageUrls}
        onFilesChange={form.onFilesChange}
        onImageUrlsChange={form.setImageUrls}
      />

      <section className="description-workflow" aria-label="カテゴリ別 説明文作成ワークフロー">
        <header className="description-workflow-header">
          <div>
            <strong>{workflow.title}</strong>
            <p>{workflow.hint}</p>
          </div>
          <div className="workflow-header-tools">
            <button
              type="button"
              className="text-button workflow-view-toggle"
              onClick={() => setShowAllWorkflowSteps((prev) => !prev)}
            >
              {showAllWorkflowSteps ? 'ステップ表示に戻す' : 'すべて表示'}
            </button>
            <span className="listing-help" tabIndex={0} title="カテゴリに合わせて順番に項目を入力すると、見出し形式（本なら書名・著者・定価形式）で説明文を自動作成します。未入力の項目は省略されます。">?</span>
          </div>
        </header>

        {!showAllWorkflowSteps && (
          <div className="workflow-stepper" role="tablist" aria-label="説明文ワークフローのステップ">
            {workflowSteps.map((step, index) => (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={index === safeStepIndex}
                className={`workflow-step-pill${index === safeStepIndex ? ' is-active' : ''}${index < safeStepIndex ? ' is-done' : ''}`}
                onClick={() => setWorkflowStepIndex(index)}
              >
                {step.label}
              </button>
            ))}
          </div>
        )}

        {isStepVisible('basic') && basicFields.length > 0 && (
          <div className="workflow-section">
            {showAllWorkflowSteps && <span className="workflow-subheading">1. 基本情報</span>}
            <div className="workflow-grid">
              {basicFields.map((field) => (
                <label key={field.key}>
                  <span>{field.label}</span>
                  <input
                    value={form.workflowValues[field.key] ?? ''}
                    onChange={(event) => form.updateWorkflowValue(field.key, event.target.value)}
                    placeholder={field.placeholder}
                    maxLength={200}
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {isStepVisible('condition') && conditionFields.length > 0 && (
          <div className="workflow-section">
            {showAllWorkflowSteps && <span className="workflow-subheading">2. 状態・使用感</span>}
            {conditionFields.map((field) => (
              <label key={field.key} className="workflow-full">
                <span>{field.label}</span>
                <textarea
                  rows={3}
                  value={form.workflowValues[field.key] ?? ''}
                  onChange={(event) => form.updateWorkflowValue(field.key, event.target.value)}
                  placeholder={field.placeholder}
                  maxLength={300}
                />
              </label>
            ))}
          </div>
        )}

        {isStepVisible('measurements') && measurementFields.length > 0 && (
          <div className="workflow-measurements">
            <span className="workflow-subheading">
              {form.draft.category === 'ファッション' ? '実寸（平置き・任意）' : 'サイズ・実寸（任意）'}
            </span>
            <div className={measurementFields.length > 1 ? 'workflow-measurements-grid' : 'workflow-full'}>
              {measurementFields.map((field) => (
                <label key={field.key}>
                  <span>{field.label}{field.unit ? `（${field.unit}）` : ''}</span>
                  <input
                    value={form.workflowValues[field.key] ?? ''}
                    onChange={(event) => form.updateWorkflowValue(field.key, event.target.value)}
                    placeholder={field.placeholder}
                    maxLength={80}
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {isStepVisible('extra') && (
          <div className="workflow-section">
            {showAllWorkflowSteps && <span className="workflow-subheading">梱包・その他</span>}
            {extraFields.map((field) => (
              <label key={field.key} className="workflow-full">
                <span>{field.label}</span>
                <input
                  value={form.workflowValues[field.key] ?? ''}
                  onChange={(event) => form.updateWorkflowValue(field.key, event.target.value)}
                  placeholder={field.placeholder}
                  maxLength={200}
                />
              </label>
            ))}
            {form.sellerNotes.length > 0 && (
              <div className="workflow-seller-notes">
                <span className="workflow-subheading">【その他】に自動反映されるプロフィール設定</span>
                <ul>
                  {form.sellerNotes.map((note) => <li key={note}>{note}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}

        {!showAllWorkflowSteps && (
          <div className="workflow-step-nav">
            <button
              type="button"
              className="secondary-button"
              disabled={safeStepIndex === 0}
              onClick={() => setWorkflowStepIndex((prev) => Math.max(0, prev - 1))}
            >
              ← 前の項目
            </button>
            <span className="workflow-step-counter">{safeStepIndex + 1} / {workflowSteps.length}</span>
            {safeStepIndex < workflowSteps.length - 1 ? (
              <button
                type="button"
                className="secondary-button"
                onClick={() => setWorkflowStepIndex((prev) => Math.min(workflowSteps.length - 1, prev + 1))}
              >
                次の項目 →
              </button>
            ) : (
              <button
                type="button"
                className="secondary-button"
                disabled={form.aiBusy || form.busy}
                onClick={form.applyWorkflowTemplate}
              >
                テンプレートを反映
              </button>
            )}
          </div>
        )}

        <div className="listing-ai-actions">
          <button
            className="ai-generate"
            type="button"
            title="入力したワークフロー項目とプロフィール設定をもとにGeminiが説明文を作成します"
            disabled={form.aiBusy || form.busy}
            onClick={() => void form.generateProductDescription()}
          >
            {uiIcons.sparkles} {form.aiBusy ? 'Geminiが作成中…' : 'AIで説明文をつくる'}
          </button>
          <button
            className="secondary-button listing-chat-toggle"
            type="button"
            title="入力項目をそのまま見出し形式のテンプレートとして下書きに反映します"
            disabled={form.aiBusy || form.busy}
            onClick={form.applyWorkflowTemplate}
          >
            テンプレートを反映
          </button>
          <button
            className="secondary-button listing-chat-toggle"
            type="button"
            title="出品内容についてAIに相談します"
            onClick={onToggleAssistant}
          >
            {assistantOpen ? 'AI相談を閉じる' : 'AIに相談する'}
          </button>
        </div>
      </section>

      <label>商品説明<textarea value={form.draft.description} onChange={(event) => form.updateDraft('description', event.target.value)} rows={10} maxLength={2000} required placeholder="上のワークフローから自動作成するか、商品の魅力・状態・実寸などを入力してください" /></label>
    </>
  )
}

export default ListingFormStep
