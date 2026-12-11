import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Icon from '../../../components/Icon'
import PageFrame from '../../../components/PageFrame'
import { createConversation } from '../../messages/api/messages'
import { purchaseProduct } from '../../purchase/api/purchase'
import { getProducts, searchProductsWithAI, type AISearchIntent, type AISearchRefinement } from '../api/products'
import BrowseProductGrid from '../components/BrowseProductGrid'
import { browseCategoryItems, getSubcategories } from '../data/categories'
import { sampleProducts } from '../data/sampleProducts'
import type { Product } from '../types'
import { getSession } from '../../../utils/session'
import { showToast } from '../../../utils/toast'
import '../products.css'

const PAGE_SIZE = 24

const loadFavorites = (): string[] => {
  try {
    const saved = JSON.parse(localStorage.getItem('nook-favorites') ?? '[]') as unknown
    return Array.isArray(saved) && saved.every((id) => typeof id === 'string') ? saved : []
  } catch {
    return []
  }
}

const scoreProduct = (item: Product, rawQuery: string, intent: AISearchIntent | null): number => {
  const titleLower = item.title.toLowerCase()
  const descLower = item.description.toLowerCase()
  const catLower = `${item.category} ${item.subcategory ?? ''}`.toLowerCase()
  const fullLower = `${titleLower} ${catLower} ${descLower} ${item.sellerName.toLowerCase()}`
  const terms = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean)

  if (intent) {
    if (intent.minPrice != null && item.price < intent.minPrice) return 0
    if (intent.maxPrice != null && item.price > intent.maxPrice) return 0
  }

  let score = 0
  if (terms.length > 0 && terms.every((term) => fullLower.includes(term))) {
    score += 100
  }
  for (const term of terms) {
    if (titleLower.includes(term)) score += 60
    else if (descLower.includes(term)) score += 25
  }

  if (intent) {
    if (item.subcategory && intent.subcategories.includes(item.subcategory)) {
      score += 55
    }
    if (intent.categories.includes(item.category)) {
      score += 30
    }
    for (const kw of intent.keywords) {
      const k = kw.toLowerCase()
      if (titleLower.includes(k)) score += 28
      else if (catLower.includes(k)) score += 16
      else if (descLower.includes(k)) score += 12
    }
  }

  return score
}

const ItemsCatalogPage = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const session = getSession()
  const token = session?.token ?? ''
  const user = session?.user ?? null

  const query = searchParams.get('q') ?? ''
  const category = searchParams.get('category') || 'すべて'
  const subcategory = searchParams.get('subcategory') || 'すべて'
  const sortBy = searchParams.get('sort') || (query ? 'relevance' : 'new')
  const rawPage = Number(searchParams.get('page') || '1')
  const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1

  const [draftQuery, setDraftQuery] = useState(query)
  const [products, setProducts] = useState<Product[]>(import.meta.env.DEV ? sampleProducts : [])
  const [favorites, setFavorites] = useState<string[]>(loadFavorites)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [backendReady, setBackendReady] = useState(false)
  const [backendError, setBackendError] = useState('')
  const [aiIntent, setAiIntent] = useState<AISearchIntent | null>(null)
  const [aiSearching, setAiSearching] = useState(false)
  const [refinements, setRefinements] = useState<AISearchRefinement[]>([])

  useEffect(() => {
    setDraftQuery(query)
    setRefinements([])
  }, [query])

  useEffect(() => {
    let active = true
    getProducts().then((items) => {
      if (!active) return
      setProducts(items)
      setBackendReady(true)
      setBackendError('')
    }).catch((reason: unknown) => {
      if (!active) return
      setBackendReady(false)
      setBackendError(reason instanceof Error ? reason.message : '商品を読み込めませんでした')
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setAiIntent(null)
      setAiSearching(false)
      return
    }
    let active = true
    setAiSearching(true)
    searchProductsWithAI(trimmed, refinements)
      .then((intent) => {
        if (active) setAiIntent(intent)
      })
      .catch(() => {
        if (active) setAiIntent(null)
      })
      .finally(() => {
        if (active) setAiSearching(false)
      })
    return () => { active = false }
  }, [query, refinements])

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams)
    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === 'すべて' || (key === 'page' && value === '1')) {
        next.delete(key)
      } else {
        next.set(key, value)
      }
    }
    setSearchParams(next)
  }

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextQ = draftQuery.trim()
    updateParams({ q: nextQ || null, sort: nextQ ? 'relevance' : null, page: '1' })
  }

  const subcategories = getSubcategories(category)

  const filteredProducts = useMemo(() => {
    const hasQuery = Boolean(query.trim())
    const scored: { item: Product; score: number }[] = []

    for (const item of products) {
      if (category !== 'すべて' && item.category !== category) continue
      if (subcategory !== 'すべて' && item.subcategory !== subcategory) continue
      if (!hasQuery) {
        scored.push({ item, score: 1 })
        continue
      }
      const score = scoreProduct(item, query, aiIntent)
      if (score > 0) {
        scored.push({ item, score })
      }
    }

    scored.sort((a, b) => {
      if (sortBy === 'relevance' && hasQuery) {
        if (b.score !== a.score) return b.score - a.score
      }
      if (sortBy === 'price-asc') return a.item.price - b.item.price
      if (sortBy === 'price-desc') return b.item.price - a.item.price
      return new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime()
    })

    return scored.map((entry) => entry.item)
  }, [aiIntent, category, products, query, sortBy, subcategory])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const safePage = Math.min(currentPage, totalPages)
  const pageProducts = useMemo(
    () => filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredProducts, safePage],
  )

  const toggleFavorite = (id: string) => {
    setFavorites((current) => {
      const updated = current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id]
      localStorage.setItem('nook-favorites', JSON.stringify(updated))
      return updated
    })
  }

  const startConversation = async (item: Product) => {
    if (!token) {
      navigate('/login', { state: { from: `/items?${searchParams.toString()}` } })
      return
    }
    if (user?.id === item.sellerId) {
      navigate(`/messages?productId=${encodeURIComponent(item.id)}&role=seller`)
      return
    }
    setBusy(true)
    try {
      const thread = await createConversation(item.id, token)
      navigate(`/messages?conversationId=${thread.id}`)
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : 'メッセージを開始できませんでした', 'error')
    } finally {
      setBusy(false)
    }
  }

  const buyProduct = async (item: Product) => {
    if (!token) {
      navigate('/login', { state: { from: `/purchase/${item.id}` } })
      return
    }
    setBusy(true)
    try {
      const updated = await purchaseProduct(item.id, token)
      setProducts((current) => current.map((p) => p.id === updated.id ? updated : p))
      showToast('購入しました。取引メッセージを送れます')
    } catch (reason) {
      showToast(reason instanceof Error ? reason.message : '購入できませんでした', 'error')
    } finally {
      setBusy(false)
    }
  }

  const hasActiveFilter = Boolean(query || category !== 'すべて' || subcategory !== 'すべて')
  const productLoadFailed = !backendReady && Boolean(backendError) && !import.meta.env.DEV

  return (
    <PageFrame
      eyebrow="CATALOG"
      title={query ? `「${query}」の検索結果` : 'すべての商品'}
      description="「3000円以下の服」のような言葉でも、AIが意図を理解して関連度の高い順に表示します。"
    >
      <div className="catalog-stack">
        <section className="page-card catalog-controls" aria-label="商品検索と絞り込み">
          <form className="catalog-search-form" onSubmit={handleSearchSubmit}>
            <div className="search-box catalog-search-box">
              <Icon name="search" size={19} />
              <input
                aria-label="キーワードや自然な言葉で商品を検索"
                placeholder="例：服 / 3000円以下のプレゼント / キャンプ用品"
                value={draftQuery}
                onChange={(event) => setDraftQuery(event.target.value)}
              />
              {draftQuery && (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => {
                    setDraftQuery('')
                    updateParams({ q: null, sort: null, page: '1' })
                  }}
                >
                  クリア
                </button>
              )}
            </div>
            <button type="submit" className="primary-button">AI検索</button>
          </form>

          {query.trim() && (aiSearching || aiIntent) && (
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
                          onClick={() => {
                            setRefinements((current) => current.slice(0, idx))
                            updateParams({ page: '1' })
                          }}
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
                            onClick={() => {
                              const question = aiIntent.followUp?.question ?? ''
                              setRefinements((current) => [...current, { question, answer: option }])
                              updateParams({ page: '1' })
                            }}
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
          )}

          <div className="catalog-filter-group">
            <div className="subcategory-bar catalog-category-bar" role="group" aria-label="大カテゴリ">
              {browseCategoryItems.map(({ value }) => (
                <button
                  key={value}
                  type="button"
                  className={`subcategory-pill ${category === value ? 'selected' : ''}`}
                  aria-pressed={category === value}
                  onClick={() => updateParams({ category: value, subcategory: null, page: '1' })}
                >
                  {value}
                </button>
              ))}
            </div>
            {subcategories.length > 0 && (
              <div className="subcategory-bar" role="group" aria-label={`${category}のサブカテゴリ`}>
                <button
                  type="button"
                  className={`subcategory-pill ${subcategory === 'すべて' ? 'selected' : ''}`}
                  aria-pressed={subcategory === 'すべて'}
                  onClick={() => updateParams({ subcategory: null, page: '1' })}
                >
                  {category} すべて
                </button>
                {subcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    className={`subcategory-pill ${subcategory === sub ? 'selected' : ''}`}
                    aria-pressed={subcategory === sub}
                    onClick={() => updateParams({ subcategory: sub, page: '1' })}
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
            {hasActiveFilter ? '条件に一致する商品' : '登録中の商品'}
            <span>{productLoadFailed ? '—' : `${filteredProducts.length}件`}</span>
            {hasActiveFilter && (
              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setDraftQuery('')
                  setSearchParams(new URLSearchParams())
                }}
              >
                条件をリセット
              </button>
            )}
          </p>
          <label className="sort-control">
            並び替え
            <select
              value={sortBy}
              onChange={(event) => updateParams({ sort: event.target.value, page: '1' })}
            >
              {query.trim() && <option value="relevance">AIおすすめ順</option>}
              <option value="new">新着順</option>
              <option value="price-asc">価格の低い順</option>
              <option value="price-desc">価格の高い順</option>
            </select>
          </label>
        </div>

        <BrowseProductGrid
          products={pageProducts}
          favorites={favorites}
          loading={loading}
          busy={busy}
          backendReady={backendReady}
          user={user}
          loadError={productLoadFailed ? backendError : undefined}
          onToggleFavorite={toggleFavorite}
          onStartConversation={(item) => void startConversation(item)}
          onBuyProduct={(item) => void buyProduct(item)}
        />

        {totalPages > 1 && (
          <nav className="catalog-pagination" aria-label="ページネーション">
            <button
              type="button"
              className="secondary-button"
              disabled={safePage <= 1}
              onClick={() => {
                updateParams({ page: String(safePage - 1) })
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            >
              ← 前へ
            </button>
            <span className="catalog-page-indicator">{safePage} / {totalPages} ページ</span>
            <button
              type="button"
              className="secondary-button"
              disabled={safePage >= totalPages}
              onClick={() => {
                updateParams({ page: String(safePage + 1) })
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
