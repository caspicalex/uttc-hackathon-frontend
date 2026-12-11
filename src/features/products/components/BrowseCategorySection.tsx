import { Link } from 'react-router-dom'
import Icon from '../../../components/Icon'
import { listingCategoryIcons } from '../../../components/icons'
import { browseCategoryItems, getSubcategories } from '../data/categories'

type Props = {
  selectedCategory: string
  selectedSubcategory: string
  onSelectCategory(category: string): void
  onSelectSubcategory(subcategory: string): void
}

const BrowseCategorySection = ({
  selectedCategory,
  selectedSubcategory,
  onSelectCategory,
  onSelectSubcategory,
}: Props) => {
  const subcategories = getSubcategories(selectedCategory)
  const itemsLink = selectedCategory !== 'すべて'
    ? `/items?category=${encodeURIComponent(selectedCategory)}${selectedSubcategory !== 'すべて' ? `&subcategory=${encodeURIComponent(selectedSubcategory)}` : ''}`
    : '/items'

  return (
    <section className="category-section" aria-label="カテゴリ">
      <div className="category-heading">
        <div><span className="section-kicker">EXPLORE BY CATEGORY</span><h2>カテゴリから探す</h2></div>
        <Link className="view-all" to={itemsLink}>
          {selectedCategory !== 'すべて' ? `「${selectedCategory}」をすべて見る` : '全商品・AI検索へ'} <Icon name="arrow" size={16} />
        </Link>
      </div>
      <div className="category-list">
        {browseCategoryItems.map(({ value, iconKey, className }) => (
          <button
            key={value}
            className={`category-chip ${selectedCategory === value ? 'selected' : ''}`}
            title={`${value}の商品を見る`}
            aria-pressed={selectedCategory === value}
            onClick={() => onSelectCategory(value)}
          >
            <span className={`category-icon ${className}`} aria-hidden="true">{listingCategoryIcons[iconKey]}</span>{value}
          </button>
        ))}
      </div>
      {subcategories.length > 0 && (
        <div className="subcategory-bar" role="group" aria-label={`${selectedCategory}のサブカテゴリ`}>
          <button
            type="button"
            className={`subcategory-pill ${selectedSubcategory === 'すべて' ? 'selected' : ''}`}
            aria-pressed={selectedSubcategory === 'すべて'}
            onClick={() => onSelectSubcategory('すべて')}
          >
            すべて
          </button>
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              className={`subcategory-pill ${selectedSubcategory === sub ? 'selected' : ''}`}
              aria-pressed={selectedSubcategory === sub}
              onClick={() => onSelectSubcategory(sub)}
            >
              {sub}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}

export default BrowseCategorySection
