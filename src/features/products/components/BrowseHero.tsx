import { Link } from 'react-router-dom'
import Icon from '../../../components/Icon'

const DEMO_AI_QUERY = '3000円以下のプレゼント'

const BrowseHero = () => (
  <section className="hero">
    <div className="hero-copy">
      <div className="eyebrow"><span className="eyebrow-dot" /> SOTTO VOCE, SOFTLY.</div>
      <h1>ことばで探せて、<br /><span>気負わず出せる。</span></h1>
      <p>AIがそっと寄り添うフリマアプリ。<br />探す迷いも、出品の手間も、AIが静かに引き受けます。</p>
      <div className="hero-actions">
        <a className="primary-button" href="#items">商品を見てみる <Icon name="arrow" size={18} /></a>
        <Link className="text-button" to="/sell">出品してみる</Link>
      </div>
      <ul className="hero-features" aria-label="主なAIサポート機能">
        <li><Icon name="sparkle" size={14} /> 自然文AI検索</li>
        <li>価格相場ヒストグラム</li>
        <li>AI説明文・安全チェック</li>
      </ul>
    </div>
    <div className="hero-art" aria-label="身の回りの愛用品が並ぶテーブル">
      <div className="hero-image hero-image-large">
        <img src="/images/hero-sotto.jpg" alt="本やマグカップ、ヘッドホン、カメラなど身近なアイテムが並ぶテーブル" />
      </div>
      <Link
        className="floating-card floating-card-ai"
        to={`/items?q=${encodeURIComponent(DEMO_AI_QUERY)}`}
        aria-label={`AI自然文検索を試す: ${DEMO_AI_QUERY}`}
      >
        <span className="floating-ai-icon" aria-hidden="true">
          <Icon name="sparkle" size={20} />
        </span>
        <div className="floating-ai-body">
          <small>AI自然文検索を試す</small>
          <strong>「3,000円以下のプレゼント」</strong>
        </div>
        <span className="floating-ai-arrow" aria-hidden="true">
          <Icon name="arrow" size={16} />
        </span>
      </Link>
      <div className="hero-sparkle sparkle-one" aria-hidden="true"><Icon name="sparkle" size={24} /></div>
      <div className="hero-sparkle sparkle-two" aria-hidden="true"><Icon name="sparkle" size={18} /></div>
      <span className="hero-sticker">find<br />your<br />next ♡</span>
    </div>
  </section>
)

export default BrowseHero
