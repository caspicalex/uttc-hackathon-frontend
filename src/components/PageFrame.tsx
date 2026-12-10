import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import HeaderActions from './HeaderActions'
import { getSession } from '../utils/session'

type Props = {
  eyebrow: string
  title: ReactNode
  description?: string
  children: ReactNode
}

const PageFrame = ({ eyebrow, title, description, children }: Props) => {
  const session = getSession()

  return (
    <div className="inner-page">
      <header className="inner-header">
        <Link className="brand" to="/browse">
          <span className="brand-mark" aria-hidden="true">n</span>
          <span>nook<span className="brand-period">.</span></span>
        </Link>
        <HeaderActions user={session?.user ?? null} token={session?.token ?? ''} />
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
