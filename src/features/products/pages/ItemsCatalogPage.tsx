import Icon from '../../../components/Icon'
import InfoTooltip from '../../../components/InfoTooltip'
import PageFrame from '../../../components/PageFrame'
import AISearchBanner from '../components/AISearchBanner'
import BrowseProductGrid from '../components/BrowseProductGrid'
import { browseCategoryItems } from '../data/categories'
import { useItemsCatalog } from '../hooks/useItemsCatalog'
import '../products.css'

const ItemsCatalogPage = () => {
  const catalog = useItemsCatalog()

  const isAiMode = catalog.searchMode === 'ai'

  return (
    <PageFrame
      eyebrow={isAiMode ? 'AI SEARCH & CATALOG' : 'KEYWORD SEARCH & CATALOG'}
      title={catalog.query ? `「${catalog.query}」の検索結果` : 'すべての商品'}
      description={isAiMode
        ? '「10月下旬に着るおしゃれな上着」「3000円以下のプレゼント」のような自然な言葉でも、AIが意図を理解して関連度の高い順に表示します。'
        : '商品名や説明文のキーワード一致でシンプルに検索します。AI検索との結果比較にもご利用いただけます。'}
    >
      <div className="catalog-stack">
        <section className="page-card catalog-controls" aria-label="商品検索と絞り込み">
          <div className="search-mode-bar">
            <div className="search-mode-switch" role="group" aria-label="検索モード切替">
              <button
                type="button"
                className={isAiMode ? 'active is-ai' : ''}
                aria-pressed={isAiMode}
                onClick={() => catalog.setSearchMode('ai')}
              >
                <Icon name="sparkle" size={15} />
                AI検索
              </button>
              <button
                type="button"
                className={!isAiMode ? 'active' : ''}
                aria-pressed={!isAiMode}
                onClick={() => catalog.setSearchMode('keyword')}
              >
                <Icon name="search" size={15} />
                通常検索
              </button>
            </div>
            <InfoTooltip
              label="検索モードの説明"
              text={isAiMode
                ? '自然文・同義語・予算をAIが解析して関連度の高い順に提案します。'
                : '商品名・カテゴリ・説明文のキーワード一致のみで高速検索します（AI解析なし）。'}
              placement="bottom"
              align="left"
            />
          </div>

          <form className="catalog-search-form" onSubmit={catalog.handleSearchSubmit}>
            <div className={`search-box catalog-search-box ${isAiMode ? 'is-ai-search' : ''}`}>
              <span className={isAiMode ? 'search-ai-icon' : 'search-normal-icon'}>
                <Icon name={isAiMode ? 'sparkle' : 'search'} size={19} />
              </span>
              <input
                aria-label={isAiMode ? 'AIに自然な言葉で商品を検索' : 'キーワードで商品を検索'}
                placeholder={isAiMode
                  ? '例：10月下旬に着るおしゃれな上着 / 3000円以下のプレゼント'
                  : 'キーワードを入力'}
                value={catalog.draftQuery}
                onChange={(event) => catalog.setDraftQuery(event.target.value)}
              />
              {catalog.draftQuery && (
                <button type="button" className="text-button" onClick={catalog.clearSearch}>
                  クリア
                </button>
              )}
            </div>
            <button type="submit" className="primary-button catalog-search-submit">
              {isAiMode ? (
                <>
                  <Icon name="sparkle" size={16} />
                  AI検索
                </>
              ) : (
                <>
                  <Icon name="search" size={16} />
                  検索
                </>
              )}
            </button>
          </form>

          {isAiMode ? (
            <AISearchBanner
              query={catalog.query}
              aiSearching={catalog.isAiPending}
              aiIntent={catalog.aiIntent}
              refinements={catalog.refinements}
              onSelectFollowUp={catalog.selectFollowUp}
              onRemoveRefinementFrom={catalog.removeRefinementFrom}
            />
          ) : catalog.query.trim() && (
            <div className="keyword-search-banner" role="status">
              <span className="keyword-search-badge">通常検索</span>
              <p>「{catalog.query}」のキーワード一致結果を表示しています。</p>
              <button
                type="button"
                className="secondary-button keyword-compare-button"
                onClick={() => catalog.setSearchMode('ai')}
              >
                <Icon name="sparkle" size={15} />
                AI検索で比較する
              </button>
            </div>
          )}

          <div className="catalog-filter-group">
            <div className="subcategory-bar catalog-category-bar" role="group" aria-label="大カテゴリ">
              {browseCategoryItems.map(({ value }) => (
                <button
                  key={value}
                  type="button"
                  className={`subcategory-pill ${catalog.category === value ? 'selected' : ''}`}
                  aria-pressed={catalog.category === value}
                  onClick={() => catalog.updateParams({ category: value, subcategory: null, page: '1' })}
                >
                  {value}
                </button>
              ))}
            </div>
            {catalog.subcategories.length > 0 && (
              <div className="subcategory-bar" role="group" aria-label={`${catalog.category}のサブカテゴリ`}>
                <button
                  type="button"
                  className={`subcategory-pill ${catalog.subcategory === 'すべて' ? 'selected' : ''}`}
                  aria-pressed={catalog.subcategory === 'すべて'}
                  onClick={() => catalog.updateParams({ subcategory: null, page: '1' })}
                >
                  {catalog.category} すべて
                </button>
                {catalog.subcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    className={`subcategory-pill ${catalog.subcategory === sub ? 'selected' : ''}`}
                    aria-pressed={catalog.subcategory === sub}
                    onClick={() => catalog.updateParams({ subcategory: sub, page: '1' })}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="items-toolbar catalog-toolbar">
          <p>
            {catalog.hasActiveFilter ? '条件に一致する商品' : '登録中の商品'}
            <span>
              {catalog.isAiPending
                ? 'AI検索中…'
                : catalog.productLoadFailed
                  ? '—'
                  : `${catalog.filteredCount}件`}
            </span>
            {catalog.hasActiveFilter && !catalog.isAiPending && (
              <button type="button" className="text-button" onClick={catalog.resetAllFilters}>
                条件をリセット
              </button>
            )}
          </p>
          <label className="sort-control">
            並び替え
            <select
              value={catalog.sortBy}
              disabled={catalog.isAiPending}
              onChange={(event) => catalog.updateParams({ sort: event.target.value, page: '1' })}
            >
              {catalog.query.trim() && (
                <option value="relevance">{isAiMode ? 'AIおすすめ順' : '一致度順'}</option>
              )}
              <option value="new">新着順</option>
              <option value="price-asc">価格の低い順</option>
              <option value="price-desc">価格の高い順</option>
            </select>
          </label>
        </div>

        {catalog.isAiPending ? (
          <div className="ai-searching-stage" role="status" aria-live="polite">
            <div className="ai-searching-visual" aria-hidden="true">
              <span className="ai-searching-ring" />
              <span className="ai-searching-sparkle ai-searching-sparkle-1">
                <Icon name="sparkle" size={16} />
              </span>
              <span className="ai-searching-sparkle ai-searching-sparkle-2">
                <Icon name="sparkle" size={13} />
              </span>
              <span className="ai-searching-lens">
                <Icon name="search" size={30} />
              </span>
            </div>
            <h3>AIが商品を検索しています…</h3>
            <p>
              「{catalog.query}」の意図・カテゴリ・予算を解析して、ぴったりの商品をスコア順に並べています。
            </p>
            <div className="ai-searching-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>
        ) : (
          <BrowseProductGrid
            products={catalog.pageProducts}
            favorites={catalog.favorites}
            loading={catalog.loading}
            busy={catalog.busy}
            backendReady={catalog.backendReady}
            user={catalog.user}
            loadError={catalog.productLoadFailed ? catalog.backendError : undefined}
            onToggleFavorite={catalog.toggleFavorite}
            onStartConversation={(item) => void catalog.startConversation(item)}
            onBuyProduct={(item) => void catalog.buyProduct(item)}
          />
        )}

        {!catalog.isAiPending && catalog.totalPages > 1 && (
          <nav className="catalog-pagination" aria-label="ページネーション">
            <button
              type="button"
              className="secondary-button"
              disabled={catalog.safePage <= 1}
              onClick={() => {
                catalog.updateParams({ page: String(catalog.safePage - 1) })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              ← 前へ
            </button>
            <span className="catalog-page-indicator">{catalog.safePage} / {catalog.totalPages} ページ</span>
            <button
              type="button"
              className="secondary-button"
              disabled={catalog.safePage >= catalog.totalPages}
              onClick={() => {
                catalog.updateParams({ page: String(catalog.safePage + 1) })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              次へ →
            </button>
          </nav>
        )}
      </div>
    </PageFrame>
  )
}

export default ItemsCatalogPage
