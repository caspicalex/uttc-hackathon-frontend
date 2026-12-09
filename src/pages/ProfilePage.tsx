import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageFrame from '../components/PageFrame'
import { api } from '../lib/api'
import type { Conversation, Product } from '../lib/api'
import { clearSession, getFavorites, getSession, saveSession } from '../lib/session'

const ProfilePage = () => {
  const navigate = useNavigate()
  const session = getSession()
  const token = session?.token ?? ''
  const fileInput = useRef<HTMLInputElement>(null)
  const [myProducts, setMyProducts] = useState<Product[]>([])
  const [purchases, setPurchases] = useState<Product[]>([])
  const [threads, setThreads] = useState<Conversation[]>([])
  const [allProducts, setAllProducts] = useState<Product[]>([])
  const [error, setError] = useState('')
  const [avatarData, setAvatarData] = useState(session?.user.avatarData ?? '')
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarDialogOpen, setAvatarDialogOpen] = useState(false)
  const [avatarDragging, setAvatarDragging] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarError, setAvatarError] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    Promise.all([
      api.myProducts(token),
      api.myPurchases(token),
      api.conversations(token),
      api.products(),
    ]).then(([listed, bought, conversations, catalog]) => {
      if (!active) return
      setMyProducts(listed)
      setPurchases(bought)
      setThreads(conversations)
      setAllProducts(catalog)
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'プロフィール情報を読み込めませんでした')
    })
    return () => { active = false }
  }, [token])

  const signOut = () => {
    clearSession()
    navigate('/browse', { replace: true })
  }

  const prepareAvatar = async (file: File) => {
    setAvatarError('')
    if (!file.type.startsWith('image/')) {
      setAvatarError('画像ファイルを選択してください。')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError('画像は5MB以下のファイルを選択してください。')
      return
    }

    setAvatarBusy(true)
    try {
      const objectUrl = URL.createObjectURL(file)
      try {
        const image = await loadImage(objectUrl)
        if (image.naturalWidth > 8192 || image.naturalHeight > 8192) {
          throw new Error('画像のサイズが大きすぎます。')
        }
        const canvas = document.createElement('canvas')
        const side = 256
        canvas.width = side
        canvas.height = side
        const context = canvas.getContext('2d')
        if (!context) throw new Error('画像を読み込めませんでした。')
        const cropSize = Math.min(image.naturalWidth, image.naturalHeight)
        const cropX = (image.naturalWidth - cropSize) / 2
        const cropY = (image.naturalHeight - cropSize) / 2
        context.drawImage(image, cropX, cropY, cropSize, cropSize, 0, 0, side, side)
        const blob = await canvasToJpeg(canvas)
        setAvatarPreview(await readBlob(blob))
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    } catch (reason) {
      setAvatarError(reason instanceof Error ? reason.message : '画像を読み込めませんでした。')
    } finally {
      setAvatarBusy(false)
    }
  }

  const chooseAvatar = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (file) void prepareAvatar(file)
  }

  const dropAvatar = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setAvatarDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) void prepareAvatar(file)
  }

  const saveAvatar = async () => {
    if (!session || avatarPreview === null) return
    setAvatarBusy(true)
    setAvatarError('')
    try {
      const result = await api.updateAvatar(avatarPreview, token)
      const updatedUser = { ...session.user, avatarData: result.avatarData || undefined }
      saveSession({ token, user: updatedUser })
      setAvatarData(result.avatarData)
      setAvatarPreview(null)
      setAvatarDialogOpen(false)
    } catch (reason) {
      setAvatarError(reason instanceof Error ? reason.message : 'プロフィール画像を保存できませんでした。')
    } finally {
      setAvatarBusy(false)
    }
  }

  const closeAvatarDialog = () => {
    setAvatarDialogOpen(false)
    setAvatarPreview(null)
    setAvatarError('')
  }

  const favoriteProducts = allProducts.filter((product) => getFavorites().includes(product.id))
  const previewAvatar = avatarPreview === null ? avatarData : avatarPreview

  return (
    <PageFrame eyebrow="YOUR NOOK" title="マイページ" description="出品した商品や購入した商品、メッセージを確認できます。">
      {!session ? (
        <div className="page-card sign-in-prompt">
          <h2>ログインして、nookをもっと便利に</h2>
          <p>出品・購入・メッセージやお気に入りをまとめて管理できます。</p>
          <Link className="primary-button" to="/login" state={{ from: '/profile' }}>ログイン</Link>
        </div>
      ) : (
        <>
          <section className="profile-card">
            <button className="profile-avatar-button" aria-label="プロフィール画像を変更" onClick={() => setAvatarDialogOpen(true)}>
              {avatarData
                ? <img src={avatarData} alt="" />
                : <span className="profile-avatar">{session.user.name.slice(0, 1)}</span>}
            </button>
            <div><h2>{session.user.name}</h2><p>{session.user.email}</p></div>
            <button className="secondary-button" onClick={signOut}>ログアウト</button>
          </section>
          {error && <p className="page-error" role="alert">{error}</p>}
          <section className="profile-stats" aria-label="アカウント概要">
            <div><strong>{myProducts.length}</strong><span>出品中</span></div>
            <div><strong>{purchases.length}</strong><span>購入した商品</span></div>
            <div><strong>{threads.length}</strong><span>メッセージ</span></div>
          </section>
          <section className="profile-section">
            <div className="profile-section-heading"><h2>出品した商品</h2><div className="profile-section-links"><Link to="/profile/listings">一覧を見る →</Link><Link to="/sell">＋ 出品する</Link></div></div>
            {myProducts.length ? <ProductStrip products={myProducts} /> : <p className="profile-empty">出品した商品はまだありません。</p>}
          </section>
          <section className="profile-section">
            <div className="profile-section-heading"><h2>購入した商品</h2><Link to="/profile/purchases">購入履歴を見る →</Link></div>
            {purchases.length ? <ProductStrip products={purchases} /> : <p className="profile-empty">購入履歴はまだありません。</p>}
          </section>
          <section className="profile-section">
            <div className="profile-section-heading"><h2>お気に入り</h2></div>
            {favoriteProducts.length ? <ProductStrip products={favoriteProducts} /> : <p className="profile-empty">お気に入りはまだありません。</p>}
          </section>
          <Link className="profile-message-link" to="/messages">メッセージ一覧を見る <span>→</span></Link>
          {avatarDialogOpen && (
            <div className="avatar-modal-backdrop" onMouseDown={(event) => {
              if (!avatarBusy && event.target === event.currentTarget) closeAvatarDialog()
            }}>
              <section className="avatar-modal" role="dialog" aria-modal="true" aria-labelledby="avatar-dialog-title">
                <button className="modal-close" aria-label="閉じる" onClick={closeAvatarDialog} disabled={avatarBusy}>×</button>
                <span className="section-kicker">PROFILE PHOTO</span>
                <h2 id="avatar-dialog-title">プロフィール画像</h2>
                <p className="avatar-modal-description">画像を選択するか、ここにドラッグ＆ドロップしてください。</p>
                <div
                  className={`avatar-dropzone${avatarDragging ? ' is-dragging' : ''}`}
                  onDragOver={(event) => { event.preventDefault(); setAvatarDragging(true) }}
                  onDragLeave={() => setAvatarDragging(false)}
                  onDrop={dropAvatar}
                >
                  {previewAvatar
                    ? <img className="avatar-preview" src={previewAvatar} alt="プロフィール画像のプレビュー" />
                    : <span className="avatar-preview avatar-preview-placeholder">{session.user.name.slice(0, 1)}</span>}
                  <button className="secondary-button" type="button" onClick={() => fileInput.current?.click()} disabled={avatarBusy}>
                    画像を選択
                  </button>
                  <input ref={fileInput} className="avatar-file-input" type="file" accept="image/*" onChange={chooseAvatar} />
                  <small>JPG・PNGなど / 5MB以下</small>
                </div>
                {avatarError && <p className="page-error avatar-error" role="alert">{avatarError}</p>}
                <div className="avatar-modal-actions">
                  <button className="secondary-button" type="button" onClick={() => { setAvatarPreview(''); setAvatarError('') }} disabled={avatarBusy || !previewAvatar}>
                    画像を削除
                  </button>
                  <button className="primary-button" type="button" onClick={() => void saveAvatar()} disabled={avatarBusy || avatarPreview === null}>
                    {avatarBusy ? '保存中…' : '保存する'}
                  </button>
                </div>
              </section>
            </div>
          )}
        </>
      )}
    </PageFrame>
  )
}

const loadImage = (source: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('画像を読み込めませんでした。'))
    image.src = source
  })
}

const canvasToJpeg = (canvas: HTMLCanvasElement): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error('画像を変換できませんでした。'))
    }, 'image/jpeg', 0.82)
  })
}

const readBlob = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result)
      else reject(new Error('画像を読み込めませんでした。'))
    }
    reader.onerror = () => reject(new Error('画像を読み込めませんでした。'))
    reader.readAsDataURL(blob)
  })
}

const ProductStrip = ({ products }: { products: Product[] }) => {
  return (
    <div className="profile-product-list">
      {products.map((product) => (
        <Link className="profile-product" to={`/purchase/${product.id}`} key={product.id}>
          <img src={product.imageUrl || '/placeholder.svg'} alt="" />
          <span><strong>{product.title}</strong><small>¥{product.price.toLocaleString()} · {product.status === 'available' ? '出品中' : product.status === 'sold' ? '売り切れ' : product.status === 'paused' ? '出品停止中' : '取引中'}</small></span>
        </Link>
      ))}
    </div>
  )
}

export default ProfilePage
