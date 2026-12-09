import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import {
  createProduct,
  generateDescription as generateProductDescription,
  getPriceHistogram,
  moderateProduct,
  uploadProductImages,
} from '../api/listing'
import type { PriceHistogram as Histogram, ProductDescriptionStyle, ProductModerationResult } from '../api/listing'
import ImagePicker from '../components/ImagePicker'
import ListingAssistant from '../components/ListingAssistant'
import PriceHistogram from '../components/PriceHistogram'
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
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [storedImagePaths, setStoredImagePaths] = useState<string[]>([])
  const [step, setStep] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [style, setStyle] = useState<ProductDescriptionStyle>('friendly')
  const [characterLimit, setCharacterLimit] = useState<100 | 200 | 300>(100)
  const [histogram, setHistogram] = useState<Histogram | null>(null)
  const [histogramLoading, setHistogramLoading] = useState(false)
  const [histogramError, setHistogramError] = useState('')
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [moderation, setModeration] = useState<ProductModerationResult | null>(null)
  const [filePreviews, setFilePreviews] = useState<string[]>([])

  useEffect(() => {
    const previews = imageFiles.map((file) => URL.createObjectURL(file))
    setFilePreviews(previews)
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview))
  }, [imageFiles])

  useEffect(() => {
    if (!category) {
      setHistogram(null)
      setHistogramError('')
      setHistogramLoading(false)
      return
    }
    let active = true
    setHistogramLoading(true)
    setHistogramError('')
    getPriceHistogram(category).then((result) => {
      if (active) setHistogram(result)
    }).catch((reason: unknown) => {
      if (active) setHistogramError(reason instanceof Error ? reason.message : '価格データを読み込めませんでした')
    }).finally(() => {
      if (active) setHistogramLoading(false)
    })
    return () => { active = false }
  }, [category])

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
      const result = await generateProductDescription({
        title,
        category,
        condition,
        style,
        characterLimit,
      }, session.token)
      setDescription(result.description)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '説明文を作成できませんでした')
    } finally {
      setAiBusy(false)
    }
  }

  const publishProduct = async (skipModeration: boolean) => {
    if (!session) {
      navigate('/login', { state: { from: '/sell' } })
      return
    }
    setBusy(true)
    setError('')
    try {
      if (!skipModeration) {
        const result = await moderateProduct({ title, description, images: imageFiles }, session.token)
        if (!result.is_appropriate) {
          setModeration(result)
          return
        }
      }
      let uploadedPaths = storedImagePaths
      if (uploadedPaths.length !== imageFiles.length) {
        uploadedPaths = imageFiles.length
          ? (await uploadProductImages(imageFiles, session.token)).imagePaths
          : []
        if (uploadedPaths.length !== imageFiles.length) {
          throw new Error('アップロードした画像の数が一致しません。もう一度お試しください。')
        }
        setStoredImagePaths(uploadedPaths)
      }
      const item = await createProduct({
        title,
        description,
        category,
        condition,
        price: Number(price),
        imageUrls: [...uploadedPaths, ...imageUrls],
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

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step === 1) {
      setStep(2)
      return
    }
    void publishProduct(false)
  }

  const previewImages = [...filePreviews, ...imageUrls]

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
              {category && <PriceHistogram histogram={histogram} loading={histogramLoading} error={histogramError} />}
              <label>価格（円）<input type="number" min="1" max="10000000" value={price} onChange={(event) => setPrice(event.target.value)} required placeholder="3000" /></label>
              <ImagePicker
                files={imageFiles}
                imageUrls={imageUrls}
                onFilesChange={(files) => {
                  setImageFiles(files)
                  setStoredImagePaths([])
                }}
                onImageUrlsChange={setImageUrls}
              />
              <label>商品説明<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={5} maxLength={2000} required placeholder="商品の魅力や状態を教えてください" /></label>
              <div className="description-options">
                <label>説明文の雰囲気
                  <select value={style} onChange={(event) => {
                    const value = event.currentTarget.value
                    if (value === 'friendly' || value === 'simple' || value === 'polite') setStyle(value)
                  }}>
                    <option value="friendly">親しみやすい</option>
                    <option value="simple">簡潔</option>
                    <option value="polite">丁寧</option>
                  </select>
                </label>
                <label>文字数の目安
                  <select
                    value={characterLimit}
                    onChange={(event) => {
                      const value = Number(event.target.value)
                      if (value === 100 || value === 200 || value === 300) setCharacterLimit(value)
                    }}
                  >
                    <option value={100}>100文字以内</option>
                    <option value={200}>200文字以内</option>
                    <option value={300}>300文字以内</option>
                  </select>
                </label>
                <span className="listing-help" tabIndex={0} title="入力した商品名・カテゴリ・状態だけを使い、選択した雰囲気と文字数で説明文を提案します。内容は出品前に編集できます。">?</span>
              </div>
              <div className="listing-ai-actions">
                <button className="ai-generate" type="button" title="商品情報と選択した文章設定をもとにGeminiが説明文案を作成します" disabled={aiBusy || busy} onClick={() => void generateDescription()}>
                  ✳ {aiBusy ? 'Geminiが作成中…' : 'AIで説明文をつくる'}
                </button>
                <button className="secondary-button listing-chat-toggle" type="button" title="出品内容についてAIに相談します" onClick={() => setAssistantOpen((open) => !open)}>
                  {assistantOpen ? 'AI相談を閉じる' : 'AIに相談する'}
                </button>
              </div>
            </>
          ) : (
            <section className="listing-review" aria-label="出品内容の確認">
              <div className="listing-review-images">
                {previewImages.length ? previewImages.map((src, index) => <img src={src} alt={`商品画像 ${index + 1}`} key={`${src}-${index}`} />) : <span aria-hidden="true">画像なし</span>}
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
            {busy ? '確認・出品中…' : step === 1 ? '内容を確認する →' : 'AIチェックして出品する'}
          </button>
        </form>
      )}
      {assistantOpen && session && (
        <ListingAssistant
          token={session.token}
          title={title}
          category={category}
          condition={condition}
          description={description}
          onClose={() => setAssistantOpen(false)}
        />
      )}
      {moderation && !moderation.is_appropriate && (
        <div className="modal-backdrop" role="presentation">
          <section className="modal moderation-modal" role="dialog" aria-modal="true" aria-labelledby="moderation-title">
            <button type="button" className="modal-close" onClick={() => setModeration(null)} aria-label="警告を閉じる">×</button>
            <span className="modal-icon" aria-hidden="true">!</span>
            <h2 id="moderation-title">出品内容を確認してください</h2>
            <p className="modal-description">
              AIが「{moderation.violation_category || '要確認'}」に該当する可能性を検出しました。
              {moderation.reason && ` ${moderation.reason}`}
            </p>
            <p className="moderation-confidence">判定の確信度: {Math.round(moderation.confidence * 100)}%</p>
            {error && <p className="page-error" role="alert">{error}</p>}
            <div className="moderation-actions">
              <button type="button" className="secondary-button" onClick={() => { setModeration(null); setStep(1) }}>内容を見直す</button>
              <button type="button" className="primary-button" disabled={busy} onClick={() => void publishProduct(true)}>
                {busy ? '出品中…' : '警告を理解して出品する'}
              </button>
            </div>
          </section>
        </div>
      )}
    </PageFrame>
  )
}

export default SellPage
