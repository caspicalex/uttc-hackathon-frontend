import Icon from '../../../components/Icon'
import PageFrame from '../../../components/PageFrame'
import AISearchBanner from '../components/AISearchBanner'
import BrowseProductGrid from '../components/BrowseProductGrid'
import { browseCategoryItems } from '../data/categories'
import { useItemsCatalog } from '../hooks/useItemsCatalog'
import '../products.css'

const ItemsCatalogPage = () => {
  const catalog = useItemsCatalog()

  return (
    <PageFrame
      eyebrow="AI SEARCH & CATALOG"
      title={catalog.query ? `「${catalog.query}」の検索結果` : 'すべての商品'}
      description="「服」「3000円以下のプレゼント」のような自然な言葉でも、AIが意図を理解して関連度の高い順に表示します。"
    >
      <div className="catalog-stack">
        <section className="page-card catalog-controls" aria-label="商品検索と絞り込み">
          <form className="catalog-search-form" onSubmit={catalog.handleSearchSubmit}>
            <div className="search-box catalog-search-box">
              <Icon name="search" size={19} />
              <input
                aria-label="キーワードや自然な言葉で商品を検索"
                placeholder="例：服 / 3000円以下のプレゼント / キャンプ用品"
                value={catalog.draftQuery}
                onChange={(event) => catalog.setDraftQuery(event.target.value)}
              />
              {catalog.draftQuery && (
                <button type="button" className="text-button" onClick={catalog.clearSearch}>
                  クリア
                </button>
              )}
            </div>
            <button type="submit" className="primary-button">AI検索</button>
          </form>

          <AISearchBanner
            query={catalog.query}
            aiSearching={catalog.aiSearching}
            aiIntent={catalog.aiIntent}
            refinements={catalog.refinements}
            onSelectFollowUp={catalog.selectFollowUp}
            onRemoveRefinementFrom={catalog.removeRefinementFrom}
          />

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
            <span>{catalog.productLoadFailed ? '—' : `${catalog.filteredCount}件`}</span>
            {catalog.hasActiveFilter && (
              <button type="button" className="text-button" onClick={catalog.resetAllFilters}>
                条件をリセット
              </button>
            )}
          </p>
          <label className="sort-control">
            並び替え
            <select
              value={catalog.sortBy}
              onChange={(event) => catalog.updateParams({ sort: event.target.value, page: '1' })}
            >
              {catalog.query.trim() && <option value="relevance">AIおすすめ順</option>}
              <option value="new">新着順</option>
              <option value="price-asc">価格の低い順</option>
              <option value="price-desc">価格の高い順</option>
            </select>
          </label>
        </div>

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

        {catalog.totalPages > 1 && (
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
