import { Link } from 'react-router-dom'
import HeaderActions from '../../../components/HeaderActions'
import Icon from '../../../components/Icon'
import BrowseAiPromoSection from '../components/BrowseAiPromoSection'
import BrowseCategorySection from '../components/BrowseCategorySection'
import BrowseDialog from '../components/BrowseDialog'
import BrowseHero from '../components/BrowseHero'
import BrowseProductGrid from '../components/BrowseProductGrid'
import { productCategories } from '../data/categories'
import { useBrowseCatalog } from '../hooks/useBrowseCatalog'
import '../products.css'

const BrowsePage = () => {
  const catalog = useBrowseCatalog()

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/browse" aria-label="nook ホーム">
          <span className="brand-mark"><Icon name="leaf" size={21} /></span>
          <span>nook<span className="brand-period">.</span></span>
        </Link>
        <div className="search-box">
          <Icon name="search" size={19} />
          <input
            aria-label="商品を検索"
            placeholder="なにをお探しですか？"
            value={catalog.query}
            onChange={(event) => catalog.setQuery(event.target.value)}
          />
          <kbd>⌘ K</kbd>
        </div>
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
            <button className="view-all" onClick={catalog.resetFilters}>すべて見る <Icon name="arrow" size={17} /></button>
          </div>
          <div className="items-toolbar">
            <p>{catalog.query ? `「${catalog.query}」の検索結果` : 'ひとつずつ、次の持ち主を待っているもの。'} <span>{catalog.productLoadFailed ? '—' : `${catalog.visibleProducts.length}件`}</span></p>
            <label className="sort-control">並び替え <select value={catalog.sortBy} onChange={(event) => catalog.setSortBy(event.target.value)}><option value="new">新着順</option><option value="price">価格の低い順</option></select></label>
          </div>
          <BrowseProductGrid
            products={catalog.visibleProducts}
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
