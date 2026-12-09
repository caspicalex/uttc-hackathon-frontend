import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import type { User } from '../../auth/types'
import { updateAvatar } from '../api/profile'
import { saveSession } from '../../../utils/session'

type Props = {
  user: User
  token: string
  onClose(): void
  onSaved(user: User): void
}

const AvatarUploadDialog = ({ user, token, onClose, onSaved }: Props) => {
  const fileInput = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const prepareImage = async (file: File) => {
    setError('')
    if (!file.type.startsWith('image/')) {
      setError('画像ファイルを選択してください。')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('画像は5MB以下のファイルを選択してください。')
      return
    }

    setBusy(true)
    const objectUrl = URL.createObjectURL(file)
    try {
      const image = await loadImage(objectUrl)
      if (image.naturalWidth > 8192 || image.naturalHeight > 8192) {
        throw new Error('画像のサイズが大きすぎます。')
      }
      const canvas = document.createElement('canvas')
      canvas.width = 256
      canvas.height = 256
      const context = canvas.getContext('2d')
      if (!context) throw new Error('画像を読み込めませんでした。')
      const cropSize = Math.min(image.naturalWidth, image.naturalHeight)
      context.drawImage(
        image,
        (image.naturalWidth - cropSize) / 2,
        (image.naturalHeight - cropSize) / 2,
        cropSize,
        cropSize,
        0,
        0,
        256,
        256,
      )
      setPreview(await readBlob(await canvasToJpeg(canvas)))
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '画像を読み込めませんでした。')
    } finally {
      URL.revokeObjectURL(objectUrl)
      setBusy(false)
    }
  }

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (file) void prepareImage(file)
  }

  const dropImage = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) void prepareImage(file)
  }

  const save = async () => {
    if (preview === null) return
    setBusy(true)
    setError('')
    try {
      const result = await updateAvatar(preview, token)
      const updatedUser = { ...user, avatarData: result.avatarData || undefined }
      saveSession({ token, user: updatedUser })
      onSaved(updatedUser)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'プロフィール画像を保存できませんでした。')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="avatar-modal-backdrop" onMouseDown={(event) => {
      if (!busy && event.target === event.currentTarget) onClose()
    }}>
      <section className="avatar-modal" role="dialog" aria-modal="true" aria-labelledby="avatar-dialog-title">
        <button className="modal-close" aria-label="閉じる" onClick={onClose} disabled={busy}>×</button>
        <span className="section-kicker">PROFILE PHOTO</span>
        <h2 id="avatar-dialog-title">プロフィール画像</h2>
        <p className="avatar-modal-description">画像を選択するか、ここにドラッグ＆ドロップしてください。</p>
        <div
          className={`avatar-dropzone${dragging ? ' is-dragging' : ''}`}
          onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={dropImage}
        >
          {preview !== null ? (
            preview
              ? <img className="avatar-preview" src={preview} alt="プロフィール画像のプレビュー" />
              : <span className="avatar-preview avatar-preview-placeholder">{user.name.slice(0, 1)}</span>
          ) : user.avatarData
            ? <img className="avatar-preview" src={user.avatarData} alt="プロフィール画像のプレビュー" />
            : <span className="avatar-preview avatar-preview-placeholder">{user.name.slice(0, 1)}</span>}
          <button className="secondary-button" type="button" onClick={() => fileInput.current?.click()} disabled={busy}>
            画像を選択
          </button>
          <input ref={fileInput} className="avatar-file-input" type="file" accept="image/*" onChange={chooseImage} />
          <small>JPG・PNGなど / 5MB以下</small>
        </div>
        {error && <p className="page-error avatar-error" role="alert">{error}</p>}
        <div className="avatar-modal-actions">
          <button className="secondary-button" type="button" onClick={() => setPreview('')} disabled={busy || !preview}>
            画像を削除
          </button>
          <button className="primary-button" type="button" onClick={() => void save()} disabled={busy || preview === null}>
            {busy ? '保存中…' : '保存する'}
          </button>
        </div>
      </section>
    </div>
  )
}

const loadImage = (source: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = () => reject(new Error('画像を読み込めませんでした。'))
  image.src = source
})

const canvasToJpeg = (canvas: HTMLCanvasElement): Promise<Blob> => new Promise((resolve, reject) => {
  canvas.toBlob((blob) => {
    if (blob) resolve(blob)
    else reject(new Error('画像を変換できませんでした。'))
  }, 'image/jpeg', 0.82)
})

const readBlob = (blob: Blob): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') resolve(reader.result)
    else reject(new Error('画像を読み込めませんでした。'))
  }
  reader.onerror = () => reject(new Error('画像を読み込めませんでした。'))
  reader.readAsDataURL(blob)
})

export default AvatarUploadDialog
