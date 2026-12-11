import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { authenticate } from '../api/auth'
import { saveSession } from '../../../utils/session'
import PageFrame from '../../../components/PageFrame'
import '../auth.css'

type Props = {
  mode: 'login' | 'register'
}

const AuthPage = ({ mode }: Props) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isRegister = mode === 'register'
  const routeState = location.state as { from?: string } | null
  const returnTo = routeState?.from ?? '/browse'

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const session = await authenticate(mode, {
        ...(isRegister ? { name: String(form.get('name') ?? '').trim() } : {}),
        email: String(form.get('email') ?? ''),
        password: String(form.get('password') ?? ''),
      })
      saveSession(session)
      navigate(returnTo, { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'アカウントを確認できませんでした')
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageFrame
      eyebrow={isRegister ? 'JOIN THE COMMUNITY' : 'WELCOME BACK'}
      title={isRegister ? 'sotto.へようこそ' : 'おかえりなさい'}
      description="好きなものとの、新しい出会いを。"
    >
      <form className="standalone-form auth-form" onSubmit={(event) => void submit(event)}>
        {isRegister && <label>お名前<input name="name" autoComplete="name" required placeholder="hanako" /></label>}
        <label>メールアドレス<input name="email" type="email" autoComplete="email" required placeholder="hello@example.com" /></label>
        <label>パスワード<input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength={8} maxLength={72} required placeholder="8〜72文字" /></label>
        {error && <p className="page-error" role="alert">{error}</p>}
        <button className="primary-button form-primary" disabled={busy}>{busy ? '処理中…' : isRegister ? 'アカウントを作成' : 'ログイン'}</button>
      </form>
      <p className="auth-switch">
        {isRegister ? 'アカウントをお持ちですか？' : 'はじめての方ですか？'}
        <Link to={isRegister ? '/login' : '/register'} state={{ from: returnTo }}>
          {isRegister ? 'ログイン' : '新規登録'}
        </Link>
      </p>
    </PageFrame>
  )
}

export default AuthPage
