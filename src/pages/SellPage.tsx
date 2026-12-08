import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageFrame from '../components/PageFrame'
import { api } from '../lib/api'
import { getSession } from '../lib/session'

const categories = ['ファッション', 'インテリア', '家電・カメラ', 'キッチン']
const conditions = ['新品、未使用', '未使用に近い', '目立った傷や汚れなし', 'やや傷や汚れあり']

export default function SellPage() {
  const navigate = useNavigate()
  const session = getSession()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [condition, setCondition] = useState(conditions[2])
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [aiBusy, setAiBusy] = useState(false)

  async function generateDescription() {
    if (!title.trim() || !category) {
      setError('先に商品名とカテゴリを入力してください')
      return
    }
    setAiBusy(true)
    setError('')
    try {
      if (!session) {
        navigate('/login', { state: { from: '/sell' } })
        return
      }
      const result = await api.generateDescription({ title, category, condition }, session.token)
      setDescription(result.description)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '説明文を作成できませんでした')
    } finally {
      setAiBusy(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!session) {
      navigate('/login', { state: { from: '/sell' } })
      return
    }
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const item = await api.createProduct({
        title,
        description,
        category,
        condition,
        price: Number(form.get('price')),
        imageUrl: String(form.get('imageUrl') ?? ''),
      }, session.token)
      navigate(`/purchase/${item.id}`)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '出品できませんでした')
    } finally {
      setBusy(false)
    }
  }

  return (
    <PageFrame eyebrow="PASS IT ON" title="新しい持ち主を見つけよう" description="商品のことを教えてください。Geminiが説明文づくりもお手伝いします。">
      {!session ? (
        <div className="page-card sign-in-prompt">
          <h2>出品にはログインが必要です</h2>
          <p>アカウントを作成すると、商品の出品や購入者とのメッセージが利用できます。</p>
          <Link className="primary-button" to="/login" state={{ from: '/sell' }}>ログインして続ける</Link>
        </div>
      ) : (
        <form className="standalone-form sell-form" onSubmit={(event) => void submit(event)}>
          <label>商品名<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={100} placeholder="例：お気に入りのマグカップ" /></label>
          <div className="standalone-columns">
            <label>カテゴリ<select value={category} onChange={(event) => setCategory(event.target.value)} required><option value="" disabled>選択してください</option>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
            <label>商品の状態<select value={condition} onChange={(event) => setCondition(event.target.value)}>{conditions.map((value) => <option key={value}>{value}</option>)}</select></label>
          </div>
          <label>価格（円）<input name="price" type="number" min="1" max="10000000" required placeholder="3000" /></label>
          <label>写真URL <input name="imageUrl" type="url" placeholder="https://..." /></label>
          <label>商品説明<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} maxLength={2000} required placeholder="商品の魅力や状態を教えてください" /></label>
          <button className="ai-generate" type="button" disabled={aiBusy} onClick={() => void generateDescription()}>
            ✳ {aiBusy ? 'Geminiが作成中…' : 'AIで説明文をつくる'}
          </button>
          {error && <p className="page-error" role="alert">{error}</p>}
          <button className="primary-button form-primary" disabled={busy}>{busy ? '出品中…' : '出品する'}</button>
        </form>
      )}
    </PageFrame>
  )
}
