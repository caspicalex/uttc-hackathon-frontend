import { Link } from 'react-router-dom'
import HeaderActions from '../components/HeaderActions'
import Icon from '../components/Icon'
import { getSession } from '../utils/session'
import { ErrorIllustration } from './ErrorIllustrations'
import './error.css'

export type ErrorCode = 403 | 404 | 500

type Props = {
  code: ErrorCode
  onReset?(): void
}

const IconHome = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
)

const IconRefresh = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" />
    <polyline points="21 3 21 9 15 9" />
  </svg>
)

const errorContent: Record<ErrorCode, {
  title: string
  subtitleLines: [string, string]
}> = {
  403: {
    title: 'アクセス権限がありません',
    subtitleLines: [
      'このページまたは操作にアクセスする権限がありません。',
      'ログイン中のアカウントをご確認のうえお試しください。',
    ],
  },
  404: {
    title: 'ページが見つかりません',
    subtitleLines: [
      'お探しのページは存在しないか、',
      'URLが変更された可能性があります。',
    ],
  },
  500: {
    title: 'サーバーエラーが発生しました',
    subtitleLines: [
      '一時的な問題によりページを表示できませんでした。',
      '時間をおいて再読み込みするか、ホームへお戻りください。',
    ],
  },
}

const ErrorPage = ({ code, onReset }: Props) => {
  const session = getSession()
  const content = errorContent[code]

  const reload = () => {
    onReset?.()
    window.location.reload()
  }

  return (
    <div className="inner-page">
      <header className="inner-header">
        <Link className="brand" to="/browse" onClick={onReset}>
          <span className="brand-mark"><Icon name="leaf" size={21} /></span>
          <span>nook<span className="brand-period">.</span></span>
        </Link>
        <HeaderActions user={session?.user ?? null} token={session?.token ?? ''} />
      </header>
      <main className="error-page-container" role="alert">
        <ErrorIllustration code={code} />
        <h1 className="error-page-title">{content.title}</h1>
        <p className="error-page-subtitle">
          {content.subtitleLines[0]}
          <br />
          {content.subtitleLines[1]}
        </p>
        <div className="error-page-actions">
          {code === 500 ? (
            <>
              <button type="button" className="error-primary-btn is-500" onClick={reload}>
                <IconRefresh /> ページを再読み込み
              </button>
              <Link to="/browse" className="error-secondary-btn" onClick={onReset}>
                <IconHome /> ホームに戻る
              </Link>
            </>
          ) : (
            <>
              <Link to="/browse" className={`error-primary-btn is-${code}`} onClick={onReset}>
                <IconHome /> ホームに戻る
              </Link>
              {code === 403 && (
                <Link to="/login" className="error-secondary-btn" onClick={onReset}>
                  ログイン画面へ
                </Link>
              )}
              {code === 404 && (
                <Link to="/browse#items" className="error-secondary-btn" onClick={onReset}>
                  商品を探す
                </Link>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  )
}

export default ErrorPage
