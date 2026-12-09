import { Link } from 'react-router-dom'
import PageFrame from '../components/PageFrame'
import './error.css'

export type ErrorCode = 403 | 404 | 500

type Props = {
  code: ErrorCode
  onReset?(): void
}

const errorContent: Record<ErrorCode, {
  eyebrow: string
  statusText: string
  title: string
  description: string
  hint: string
}> = {
  403: {
    eyebrow: '403 FORBIDDEN',
    statusText: 'Forbidden',
    title: 'アクセス権限がありません',
    description: 'このページまたは操作にアクセスする権限がありません。',
    hint: '別のアカウントでログイン中か、セッションが切れている可能性があります。ログイン状態をご確認のうえお試しください。',
  },
  404: {
    eyebrow: '404 NOT FOUND',
    statusText: 'Not Found',
    title: 'ページが見つかりません',
    description: 'お探しのページは移動または削除された可能性があります。',
    hint: 'URLに誤りがないかをご確認いただくか、トップページから商品をお探しください。',
  },
  500: {
    eyebrow: '500 INTERNAL SERVER ERROR',
    statusText: 'Internal Server Error',
    title: 'サーバーエラーが発生しました',
    description: '一時的な問題によりページを表示できませんでした。',
    hint: 'しばらく時間をおいてからページを再読み込みするか、ホームへお戻りください。',
  },
}

const ErrorPage = ({ code, onReset }: Props) => {
  const content = errorContent[code]

  const reload = () => {
    onReset?.()
    window.location.reload()
  }

  return (
    <PageFrame eyebrow={content.eyebrow} title={content.title} description={content.description}>
      <section className="page-card error-page-card" role="alert">
        <div className={`error-code-badge is-${code}`} aria-hidden="true">
          <strong>{code}</strong>
          <span>{content.statusText}</span>
        </div>
        <h2>{content.title}</h2>
        <p>{content.hint}</p>
        <div className="error-page-actions">
          {code === 500 ? (
            <button type="button" className="primary-button" onClick={reload}>ページを再読み込み</button>
          ) : (
            <Link className="primary-button" to="/browse" onClick={onReset}>ホームへ戻る</Link>
          )}
          {code === 403 && (
            <Link className="secondary-button" to="/login" onClick={onReset}>ログイン画面へ</Link>
          )}
          {code === 404 && (
            <Link className="secondary-button" to="/browse#items" onClick={onReset}>商品を探す</Link>
          )}
          {code === 500 && (
            <Link className="secondary-button" to="/browse" onClick={onReset}>ホームへ戻る</Link>
          )}
        </div>
      </section>
    </PageFrame>
  )
}

export default ErrorPage
