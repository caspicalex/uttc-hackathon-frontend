import { Link } from 'react-router-dom'
import Icon from '../../../components/Icon'
import { sampleProducts } from '../data/sampleProducts'

const BrowseHero = () => (
  <section className="hero">
    <div className="hero-copy">
      <div className="eyebrow"><span className="eyebrow-dot" /> SOTTO VOCE, SOFTLY.</div>
      <h1>ことばで探せて、<br /><span>気負わず出せる。</span></h1>
      <p>AIがそっと寄り添うフリマアプリ。<br />使わなくなったものに、やさしい次の出会いを。</p>
      <div className="hero-actions">
        <a className="primary-button" href="#items">商品を見てみる <Icon name="arrow" size={18} /></a>
        <Link className="text-button" to="/sell">出品してみる</Link>
      </div>
      <div className="hero-trust"><span className="trust-avatars"><i>m</i><i>h</i><i>a</i></span><span>12,000人が、ものを大切につなげています</span></div>
    </div>
    <div className="hero-art" aria-label="暮らしに寄り添うアイテム">
      <div className="hero-image hero-image-large">
        <img src="https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=85" alt="花と本のある心地よい部屋" />
      </div>
      <div className="floating-card">
        <div className="floating-image">
          <img src={sampleProducts[2].imageUrl} alt="" />
        </div>
        <div><small>今週のおすすめ</small><strong>小さな花のある暮らし</strong></div>
        <span className="floating-heart"><Icon name="heart" size={17} /></span>
      </div>
      <div className="hero-sparkle sparkle-one" aria-hidden="true"><Icon name="sparkle" size={24} /></div>
      <div className="hero-sparkle sparkle-two" aria-hidden="true"><Icon name="sparkle" size={18} /></div>
      <span className="hero-sticker">find<br />your<br />next ♡</span>
    </div>
  </section>
)

export default BrowseHero
