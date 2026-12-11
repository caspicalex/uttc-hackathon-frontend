import { useEffect, useRef, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../../../components/BrandLogo'
import HeaderActions from '../../../components/HeaderActions'
import Icon from '../../../components/Icon'
import InfoTooltip from '../../../components/InfoTooltip'
import BrowseAiPromoSection from '../components/BrowseAiPromoSection'
import BrowseCategorySection from '../components/BrowseCategorySection'
import BrowseDialog from '../components/BrowseDialog'
import BrowseHero from '../components/BrowseHero'
import BrowseProductGrid from '../components/BrowseProductGrid'
import { productCategories } from '../data/categories'
import { useBrowseCatalog } from '../hooks/useBrowseCatalog'
import '../products.css'

const HOME_MAX_ITEMS = 20

const BrowsePage = () => {
  const navigate = useNavigate()
  const catalog = useBrowseCatalog()
  const searchInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const buildItemsUrl = (overrides?: { q?: string; category?: string; subcategory?: string }) => {
    const params = new URLSearchParams()
    const q = (overrides?.q ?? catalog.query).trim()
    const cat = overrides?.category ?? catalog.category
    const sub = overrides?.subcategory ?? catalog.subcategory
    if (q) params.set('q', q)
    if (cat && cat !== 'すべて') params.set('category', cat)
    if (sub && sub !== 'すべて') params.set('subcategory', sub)
    const qs = params.toString()
    return qs ? `/items?${qs}` : '/items'
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    navigate(buildItemsUrl())
  }

  const previewProducts = catalog.visibleProducts.slice(0, HOME_MAX_ITEMS)
  const totalCount = catalog.visibleProducts.length
  const allItemsUrl = buildItemsUrl()

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/browse" aria-label="sotto. ホーム">
          <BrandLogo height={36} />
        </Link>
        <form className="search-box is-ai-search" role="search" onSubmit={handleSearchSubmit}>
          <span className="search-ai-icon" title="AI自然文検索対応">
            <Icon name="sparkle" size={18} />
          </span>
          <input
            ref={searchInputRef}
            aria-label="AI検索で商品を探す"
            placeholder="AI検索：なにをお探しですか？"
            value={catalog.query}
            onChange={(event) => catalog.setQuery(event.target.value)}
          />
          <kbd>⌘ K</kbd>
          <InfoTooltip
            label="AI検索のヒント"
            text="Enterキーで全商品のAI自然文検索ページへ移動します。⌘K / Ctrl+K で素早く入力できます。"
            placement="bottom"
            align="right"
          />
        </form>
        <HeaderActions user={catalog.user} token={catalog.token} />
      </header>

      <main>
        {!catalog.backendReady && catalog.backendError && (
          <div className="connection-note" role="alert">
            {catalog.backendError}{import.meta.env.DEV && ' デモ商品を表示中です。API接続を確認すると、商品・出品・購入が連携します。'}
          </div>
        )}
        <BrowseHero />
        <BrowseCategorySection
          selectedCategory={catalog.category}
          selectedSubcategory={catalog.subcategory}
          onSelectCategory={catalog.selectCategory}
          onSelectSubcategory={catalog.setSubcategory}
        />

        <section className="items-section" id="items">
          <div className="items-heading">
            <div><span className="section-kicker">A LITTLE SOMETHING FOR YOU</span><h2>新着アイテム<span className="heading-dot">.</span></h2></div>
            <Link className="view-all" to={allItemsUrl}>すべて見る <Icon name="arrow" size={17} /></Link>
          </div>
          <div className="items-toolbar">
            <p>
              {catalog.query ? `「${catalog.query}」の検索結果` : 'ひとつずつ、次の持ち主を待っているもの。'}
              <span>
                {catalog.productLoadFailed
                  ? '—'
                  : totalCount > HOME_MAX_ITEMS
                    ? `${previewProducts.length}件表示 / 全${totalCount}件`
                    : `${totalCount}件`}
              </span>
            </p>
            <label className="sort-control">並び替え <select value={catalog.sortBy} onChange={(event) => catalog.setSortBy(event.target.value)}><option value="new">新着順</option><option value="price">価格の低い順</option></select></label>
          </div>
          <BrowseProductGrid
            products={previewProducts}
            favorites={catalog.favorites}
            loading={catalog.loading}
            busy={catalog.busy}
            backendReady={catalog.backendReady}
            user={catalog.user}
            loadError={catalog.productLoadFailed ? catalog.backendError : undefined}
            onToggleFavorite={catalog.toggleFavorite}
            onStartConversation={catalog.startConversation}
            onBuyProduct={catalog.buyProduct}
          />
          {totalCount > HOME_MAX_ITEMS && (
            <div className="items-more-wrap">
              <Link className="secondary-button" to={allItemsUrl}>
                すべての商品を見る（全{totalCount}件） <Icon name="arrow" size={17} />
              </Link>
            </div>
          )}
        </section>

        <BrowseAiPromoSection onOpenSellDialog={() => catalog.openDialog('sell')} />
      </main>

      {catalog.dialog && (
        <BrowseDialog
          dialog={catalog.dialog}
          authMode={catalog.authMode}
          categories={productCategories}
          busy={catalog.busy}
          error={catalog.error}
          token={catalog.token}
          user={catalog.user}
          activeProduct={catalog.activeProduct}
          conversation={catalog.conversation}
          onClose={() => catalog.setDialog(null)}
          onChangeAuthMode={(mode) => { catalog.setAuthMode(mode); catalog.setError('') }}
          onAuthSubmit={catalog.submitAuth}
          onListingSubmit={catalog.submitListing}
          onGenerateDescription={catalog.generateDescription}
          onSendMessage={catalog.sendMessage}
        />
      )}
      {catalog.toast && <div className="toast" role="status">{catalog.toast}</div>}
    </div>
  )
}

export default BrowsePage
