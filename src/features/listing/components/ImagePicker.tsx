import { useEffect, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { uiIcons } from '../../../components/icons'

const MAX_IMAGES = 5
const MAX_FILE_BYTES = 5 * 1024 * 1024
const MAX_TOTAL_BYTES = 15 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

type Props = {
  files: File[]
  imageUrls: string[]
  onFilesChange(files: File[]): void
  onImageUrlsChange(urls: string[]): void
}

const ImagePicker = ({ files, imageUrls, onFilesChange, onImageUrlsChange }: Props) => {
  const [inputMode, setInputMode] = useState<'file' | 'url'>('file')
  const [urlInput, setUrlInput] = useState('')
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)
  const [filePreviews, setFilePreviews] = useState<string[]>([])

  useEffect(() => {
    const previews = files.map((file) => URL.createObjectURL(file))
    setFilePreviews(previews)
    return () => previews.forEach((preview) => URL.revokeObjectURL(preview))
  }, [files])

  const addFiles = (incoming: FileList | File[]) => {
    const selected = Array.from(incoming)
    if (selected.some((file) => !ALLOWED_TYPES.has(file.type))) {
      setError('JPEG、PNG、WebP形式の画像を選択してください')
      return
    }
    if (selected.some((file) => file.size === 0 || file.size > MAX_FILE_BYTES)) {
      setError('画像は1枚5MB以下のファイルを選択してください')
      return
    }
    if ([...files, ...selected].reduce((total, file) => total + file.size, 0) > MAX_TOTAL_BYTES) {
      setError('画像ファイルの合計容量は15MBまでです')
      return
    }
    if (files.length + imageUrls.length + selected.length > MAX_IMAGES) {
      setError('画像はURLを含めて最大5枚までです')
      return
    }
    onFilesChange([...files, ...selected])
    setError('')
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragging(false)
    addFiles(event.dataTransfer.files)
  }

  const addURL = () => {
    if (!urlInput.trim()) return
    try {
      const parsed = new URL(urlInput.trim())
      if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
        throw new Error('Unsupported image URL')
      }
      if (files.length + imageUrls.length >= MAX_IMAGES) {
        setError('画像は最大5枚までです')
        return
      }
      onImageUrlsChange([...imageUrls, parsed.href])
      setUrlInput('')
      setError('')
    } catch {
      setError('有効なHTTPまたはHTTPSの画像URLを入力してください')
    }
  }

  const removeFile = (index: number) => onFilesChange(files.filter((_, fileIndex) => fileIndex !== index))
  const removeURL = (index: number) => onImageUrlsChange(imageUrls.filter((_, urlIndex) => urlIndex !== index))

  return (
    <section className="image-picker" aria-label="商品画像">
      <div className="image-picker-header">
        <span className="image-picker-label">商品画像（最大5枚）</span>
        <span className="image-picker-switch">
          {inputMode === 'file' ? (
            <>または <button type="button" className="text-button" onClick={() => { setInputMode('url'); setError('') }}>URLから入力</button></>
          ) : (
            <button type="button" className="text-button" onClick={() => { setInputMode('file'); setError('') }}>ファイル選択に戻る</button>
          )}
        </span>
      </div>
      {inputMode === 'file' ? (
        <label
          className={`image-dropzone${dragging ? ' is-dragging' : ''}`}
          onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              if (event.currentTarget.files) addFiles(event.currentTarget.files)
              event.currentTarget.value = ''
            }}
          />
          <span className="image-dropzone-icon" aria-hidden="true">{uiIcons.upload}</span>
          <strong>画像をドラッグ＆ドロップ</strong>
          <span>またはクリックして選択（JPEG・PNG・WebP、1枚5MB・合計15MBまで）</span>
        </label>
      ) : (
        <div className="image-url-box">
          <div className="image-url-form">
            <input
              type="url"
              value={urlInput}
              onChange={(event) => setUrlInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  addURL()
                }
              }}
              placeholder="https://...（画像URLを入力）"
              aria-label="商品画像URL"
            />
            <button className="secondary-button" type="button" onClick={addURL} disabled={!urlInput.trim()}>URLを追加</button>
          </div>
          <p className="image-picker-note">URL画像は商品には表示されますが、AIの禁止商品画像判定の対象外です。</p>
        </div>
      )}
      {inputMode === 'file' && (
        <p className="image-picker-note">アップロードした画像はAIの禁止商品チェック対象です。</p>
      )}
      {(files.length > 0 || imageUrls.length > 0) && (
        <ul className="image-preview-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`}>
              <img src={filePreviews[index]} alt={`${file.name}のプレビュー`} />
              <span title={file.name}>{file.name}</span>
              <button type="button" aria-label={`${file.name}を削除`} onClick={() => removeFile(index)}>×</button>
            </li>
          ))}
          {imageUrls.map((url, index) => (
            <li key={url}>
              <img src={url} alt="商品画像のプレビュー" />
              <span title={url}>{url}</span>
              <button type="button" aria-label="画像URLを削除" onClick={() => removeURL(index)}>×</button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="page-error" role="alert">{error}</p>}
    </section>
  )
}

export default ImagePicker
