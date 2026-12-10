import Icon from '../../../components/Icon'
import { listingCategoryIcons } from '../../../components/icons'
import { browseCategoryItems } from '../data/categories'

type Props = {
  selectedCategory: string
  onSelectCategory(category: string): void
}

const BrowseCategorySection = ({ selectedCategory, onSelectCategory }: Props) => (
  <section className="category-section" aria-label="カテゴリ">
    <div className="category-heading">
      <div><span className="section-kicker">EXPLORE BY CATEGORY</span><h2>カテゴリから探す</h2></div>
      <span className="category-hint">気になるカテゴリを選んでください <Icon name="arrow" size={16} /></span>
    </div>
    <div className="category-list">
      {browseCategoryItems.map(({ value, iconKey, className }) => (
        <button
          key={value}
          className={`category-chip ${selectedCategory === value ? 'selected' : ''}`}
          title={`${value}の商品を見る`}
          onClick={() => onSelectCategory(value)}
        >
          <span className={`category-icon ${className}`} aria-hidden="true">{listingCategoryIcons[iconKey]}</span>{value}
        </button>
      ))}
    </div>
  </section>
)

export default BrowseCategorySection
