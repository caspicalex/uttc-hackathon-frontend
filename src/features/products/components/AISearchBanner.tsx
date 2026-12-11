import type { AISearchIntent, AISearchRefinement } from '../api/products'

type Props = {
  query: string
  aiSearching: boolean
  aiIntent: AISearchIntent | null
  refinements: AISearchRefinement[]
  onSelectFollowUp(question: string, answer: string): void
  onRemoveRefinementFrom(index: number): void
}

const AISearchBanner = ({
  query,
  aiSearching,
  aiIntent,
  refinements,
  onSelectFollowUp,
  onRemoveRefinementFrom,
}: Props) => {
  if (!query.trim() || (!aiSearching && !aiIntent)) return null

  return (
    <div className="ai-search-banner" role="status">
      <span className="ai-search-badge">✦ AI検索</span>
      {aiSearching ? (
        <p>「{query}」の意図と関連キーワードを解析しています…</p>
      ) : aiIntent && (
        <div className="ai-search-summary">
          <p>{aiIntent.summary}</p>
          {refinements.length > 0 && (
            <div className="ai-refinement-history" aria-label="選択済みの絞り込み条件">
              {refinements.map((ref, idx) => (
                <button
                  key={`${ref.question}-${idx}`}
                  type="button"
                  className="ai-refinement-chip"
                  title="クリックしてこの条件を解除"
                  onClick={() => onRemoveRefinementFrom(idx)}
                >
                  ✓ {ref.answer} ×
                </button>
              ))}
            </div>
          )}
          {(aiIntent.categories.length > 0 || aiIntent.keywords.length > 0) && (
            <div className="ai-search-tags">
              {aiIntent.categories.map((c) => <span key={`cat-${c}`}>{c}</span>)}
              {aiIntent.subcategories.map((s) => <span key={`sub-${s}`}>{s}</span>)}
              {aiIntent.maxPrice != null && <span>¥{aiIntent.maxPrice.toLocaleString()}以下</span>}
              {aiIntent.minPrice != null && <span>¥{aiIntent.minPrice.toLocaleString()}以上</span>}
              {aiIntent.keywords.slice(0, 6).map((k) => <span key={`kw-${k}`}>#{k}</span>)}
            </div>
          )}
          {aiIntent.followUp && (
            <div className="ai-followup-box">
              <p className="ai-followup-question">{aiIntent.followUp.question}</p>
              <div className="ai-followup-options" role="group" aria-label={aiIntent.followUp.question}>
                {aiIntent.followUp.options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="ai-followup-option"
                    onClick={() => onSelectFollowUp(aiIntent.followUp?.question ?? '', option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AISearchBanner
