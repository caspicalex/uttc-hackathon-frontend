import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { createProduct, generateDescription as generateProductDescription } from '../api/listing'
import { getSession } from '../../../utils/session'
import { productCategories } from '../../products/data/categories'

const conditions = ['新品、未使用', '未使用に近い', '目立った傷や汚れなし', 'やや傷や汚れあり']

const SellPage = () => {
  const navigate = useNavigate()
  const session = getSession()
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [condition, setCondition] = useState(conditions[2])
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [step, setStep] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [aiBusy, setAiBusy] = useState(false)

  const generateDescription = async () => {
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
      const result = await generateProductDescription({ title, category, condition }, session.token)
      setDescription(result.description)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '説明文を作成できませんでした')
    } finally {
      setAiBusy(false)
    }
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step === 1) {
      setStep(2)
      return
    }

    if (!session) {
      navigate('/login', { state: { from: '/sell' } })
      return
    }
    setBusy(true)
    setError('')
    try {
      const item = await createProduct({
        title,
        description,
        category,
        condition,
        price: Number(price),
        imageUrl,
      }, session.token)
      navigate(`/sell/complete/${item.id}`, {
        replace: true,
        state: { product: item },
      })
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
          <ol className="listing-steps" aria-label="出品の進行状況">
            <li className={step === 1 ? 'current' : 'done'}><span>1</span><span className="listing-step-label">情報登録</span></li>
            <li className={step === 2 ? 'current' : ''}><span>2</span><span className="listing-step-label">内容確認</span></li>
          </ol>
          {step === 1 ? (
            <>
              <label>商品名<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={100} placeholder="例：お気に入りのマグカップ" /></label>
              <div className="standalone-columns">
                <label>カテゴリ<select value={category} onChange={(event) => setCategory(event.target.value)} required><option value="" disabled>選択してください</option>{productCategories.map((value) => <option key={value}>{value}</option>)}</select></label>
                <label>商品の状態<select value={condition} onChange={(event) => setCondition(event.target.value)}>{conditions.map((value) => <option key={value}>{value}</option>)}</select></label>
              </div>
              <label>価格（円）<input type="number" min="1" max="10000000" value={price} onChange={(event) => setPrice(event.target.value)} required placeholder="3000" /></label>
              <label>写真URL <input type="url" value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} placeholder="https://..." /></label>
              <label>商品説明<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} maxLength={2000} required placeholder="商品の魅力や状態を教えてください" /></label>
              <button className="ai-generate" type="button" title="商品情報をもとにGeminiが説明文案を作成します" disabled={aiBusy} onClick={() => void generateDescription()}>
                ✳ {aiBusy ? 'Geminiが作成中…' : 'AIで説明文をつくる'}
              </button>
            </>
          ) : (
            <section className="listing-review" aria-label="出品内容の確認">
              <div className="listing-review-image">
                {imageUrl ? <img src={imageUrl} alt="" /> : <span aria-hidden="true">画像なし</span>}
              </div>
              <div className="listing-review-copy">
                <span className="section-kicker">LISTING PREVIEW</span>
                <h2>{title}</h2>
                <p>{category} · {condition}</p>
                <strong>¥{Number(price).toLocaleString()}</strong>
                <p className="listing-review-description">{description}</p>
              </div>
              <button className="secondary-button listing-edit-button" type="button" onClick={() => setStep(1)}>内容を編集する</button>
            </section>
          )}
          {error && <p className="page-error" role="alert">{error}</p>}
          <button className="primary-button form-primary" disabled={busy || aiBusy}>
            {busy ? '出品中…' : step === 1 ? '内容を確認する →' : 'この内容で出品する'}
          </button>
        </form>
      )}
    </PageFrame>
  )
}

export default SellPage
