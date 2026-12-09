import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  eyebrow: string
  title: string
  description?: string
  children: ReactNode
}

const PageFrame = ({ eyebrow, title, description, children }: Props) => {
  return (
    <div className="inner-page">
      <header className="inner-header">
        <Link className="brand" to="/browse">
          <span className="brand-mark" aria-hidden="true">n</span>
          <span>nook<span className="brand-period">.</span></span>
        </Link>
        <nav aria-label="ページメニュー">
          <Link to="/browse">商品を探す</Link>
          <Link to="/messages">メッセージ</Link>
          <Link to="/profile">マイページ</Link>
          <Link className="inner-header-sell" to="/sell">＋ 出品する</Link>
        </nav>
      </header>
      <main className="inner-content">
        <div className="inner-heading">
          <span className="section-kicker">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children}
      </main>
    </div>
  )
}

export default PageFrame
