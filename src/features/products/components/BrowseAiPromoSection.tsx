import { Link } from 'react-router-dom'
import Icon from '../../../components/Icon'

type Props = {
  onOpenSellDialog(): void
}

const BrowseAiPromoSection = ({ onOpenSellDialog }: Props) => (
  <>
    <section className="ai-banner">
      <div className="ai-orb"><Icon name="sparkle" size={30} /></div>
      <div className="ai-copy"><span className="section-kicker">A LITTLE HELP FROM AI</span><h2>出品文づくりも、AIと一緒に。</h2><p>商品の魅力が伝わる説明文を、Geminiが提案します。</p></div>
      <button className="ai-banner-button" onClick={onOpenSellDialog}>AIで出品してみる <Icon name="arrow" size={17} /></button>
      <span className="ai-banner-decoration" aria-hidden="true"><Icon name="sparkle" size={140} /></span>
    </section>

    <section className="promise-row">
      <div><span className="promise-icon" aria-hidden="true"><Icon name="arrow" size={20} /></span><div><strong>気持ちよく、安心して</strong><p>シンプルでわかりやすい取引</p></div></div>
      <div><span className="promise-icon" aria-hidden="true"><Icon name="leaf" size={20} /></span><div><strong>ものを大切にする暮らし</strong><p>お気に入りを次の人へつなぐ</p></div></div>
      <div><span className="promise-icon" aria-hidden="true"><Icon name="sparkle" size={20} /></span><div><strong>AIが出品をお手伝い</strong><p>伝わる商品説明をかんたんに</p></div></div>
    </section>

    <footer className="site-footer">
      <Link className="brand footer-brand" to="/browse"><span className="brand-mark"><Icon name="leaf" size={18} /></span><span>nook<span className="brand-period">.</span></span></Link>
      <p>大切なものに、もう一度出会いを。</p>
      <span>© 2026 nook market</span>
    </footer>
  </>
)

export default BrowseAiPromoSection
