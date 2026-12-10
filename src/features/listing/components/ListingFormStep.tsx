import ImagePicker from './ImagePicker'
import PriceHistogram from './PriceHistogram'
import type { SellFormState } from '../hooks/useSellForm'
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

  return (
  <>
    <label>商品名<input value={form.draft.title} onChange={(event) => form.updateDraft('title', event.target.value)} required maxLength={100} placeholder="例：お気に入りのマグカップ" /></label>
    <div className="standalone-columns">
      <label>カテゴリ<select value={form.draft.category} onChange={(event) => form.updateDraft('category', event.target.value)} required><option value="" disabled>選択してください</option>{productCategories.map((value) => <option key={value}>{value}</option>)}</select></label>
      <label>サブカテゴリ<select value={form.draft.subcategory} onChange={(event) => form.updateDraft('subcategory', event.target.value)} required disabled={subcategories.length === 0}><option value="" disabled>{subcategories.length ? '選択してください' : '先にカテゴリを選択'}</option>{subcategories.map((value) => <option key={value}>{value}</option>)}</select></label>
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
    <label>商品説明<textarea value={form.draft.description} onChange={(event) => form.updateDraft('description', event.target.value)} rows={5} maxLength={2000} required placeholder="商品の魅力や状態を教えてください" /></label>
    <div className="description-options">
      <label>説明文の雰囲気
        <select value={form.style} onChange={(event) => {
          const value = event.currentTarget.value
          if (value === 'friendly' || value === 'simple' || value === 'polite') form.setStyle(value)
        }}>
          <option value="friendly">親しみやすい</option>
          <option value="simple">簡潔</option>
          <option value="polite">丁寧</option>
        </select>
      </label>
      <label>文字数の目安
        <select
          value={form.characterLimit}
          onChange={(event) => {
            const value = Number(event.target.value)
            if (value === 100 || value === 200 || value === 300) form.setCharacterLimit(value)
          }}
        >
          <option value={100}>100文字以内</option>
          <option value={200}>200文字以内</option>
          <option value={300}>300文字以内</option>
        </select>
      </label>
      <span className="listing-help" tabIndex={0} title="入力した商品名・カテゴリ・状態だけを使い、選択した雰囲気と文字数で説明文を提案します。内容は出品前に編集できます。">?</span>
    </div>
    <div className="listing-ai-actions">
      <button className="ai-generate" type="button" title="商品情報と選択した文章設定をもとにGeminiが説明文案を作成します" disabled={form.aiBusy || form.busy} onClick={() => void form.generateProductDescription()}>
        {uiIcons.sparkles} {form.aiBusy ? 'Geminiが作成中…' : 'AIで説明文をつくる'}
      </button>
      <button className="secondary-button listing-chat-toggle" type="button" title="出品内容についてAIに相談します" onClick={onToggleAssistant}>
        {assistantOpen ? 'AI相談を閉じる' : 'AIに相談する'}
      </button>
    </div>
  </>
  )
}

export default ListingFormStep
