import { useState, type FormEvent, type MouseEvent } from 'react'
import Icon from '../../../components/Icon'
import type { User } from '../../auth/types'
import type { Conversation } from '../../messages/types'
import { getSubcategories } from '../data/categories'
import type { Product } from '../types'

export type BrowseDialogName = 'login' | 'sell' | 'chat'
export type BrowseAuthMode = 'login' | 'register'

type Props = {
  dialog: BrowseDialogName
  authMode: BrowseAuthMode
  categories: string[]
  busy: boolean
  error: string
  token: string
  user: User | null
  activeProduct: Product | null
  conversation: Conversation | null
  onClose(): void
  onChangeAuthMode(mode: BrowseAuthMode): void
  onAuthSubmit(event: FormEvent<HTMLFormElement>): void
  onListingSubmit(event: FormEvent<HTMLFormElement>): void
  onGenerateDescription(event: MouseEvent<HTMLButtonElement>): void
  onSendMessage(event: FormEvent<HTMLFormElement>): void
}

const BrowseDialog = ({
  dialog,
  authMode,
  categories,
  busy,
  error,
  token,
  user,
  activeProduct,
  conversation,
  onClose,
  onChangeAuthMode,
  onAuthSubmit,
  onListingSubmit,
  onGenerateDescription,
  onSendMessage,
}: Props) => {
  const [sellCategory, setSellCategory] = useState('')
  const sellSubcategories = getSubcategories(sellCategory)

  return (
  <div className="modal-backdrop" onMouseDown={(event) => {
    if (event.target === event.currentTarget) onClose()
  }}>
    <section className={`modal ${dialog === 'chat' ? 'chat-modal' : ''}`} role="dialog" aria-modal="true">
      <button className="modal-close" aria-label="閉じる" onClick={onClose}><Icon name="close" /></button>
      {dialog === 'login' && (
        <>
          <div className="modal-icon"><Icon name="leaf" size={24} /></div>
          <span className="section-kicker">{authMode === 'register' ? 'JOIN THE COMMUNITY' : 'WELCOME BACK'}</span>
          <h2>{authMode === 'register' ? 'sotto.へようこそ' : 'おかえりなさい'}</h2>
          <p className="modal-description">好きなものとの、新しい出会いを。</p>
          <form className="form-stack" onSubmit={(event) => void onAuthSubmit(event)}>
            {authMode === 'register' && <label>お名前<input name="name" autoComplete="name" required placeholder="sotto 花子" /></label>}
            <label>メールアドレス<input name="email" type="email" autoComplete="email" required placeholder="hello@example.com" /></label>
            <label>パスワード<input name="password" type="password" autoComplete={authMode === 'register' ? 'new-password' : 'current-password'} minLength={8} maxLength={72} required placeholder="8〜72文字" /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="form-submit" disabled={busy}>{busy ? '処理中…' : authMode === 'register' ? 'アカウントを作成' : 'ログイン'}</button>
          </form>
          <p className="form-switch">
            {authMode === 'register' ? 'すでにアカウントをお持ちですか？' : 'はじめての方ですか？'}
            <button onClick={() => onChangeAuthMode(authMode === 'register' ? 'login' : 'register')}>
              {authMode === 'register' ? 'ログイン' : '新規登録'}
            </button>
          </p>
        </>
      )}
      {dialog === 'sell' && (
        <>
          <div className="modal-icon"><Icon name="bag" size={24} /></div>
          <span className="section-kicker">PASS IT ON</span><h2>新しい持ち主を見つけよう</h2>
          <p className="modal-description">商品のことを教えてください。AIが説明文づくりもお手伝いします。</p>
          <form className="form-stack" onSubmit={(event) => void onListingSubmit(event)}>
            <label>商品名<input name="title" required placeholder="例：お気に入りのマグカップ" /></label>
            <div className="form-columns">
              <label>カテゴリ
                <select name="category" required value={sellCategory} onChange={(event) => setSellCategory(event.target.value)}>
                  <option value="" disabled>選択してください</option>
                  {categories.map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label>サブカテゴリ
                <select name="subcategory" key={sellCategory} required disabled={sellSubcategories.length === 0} defaultValue="">
                  <option value="" disabled>{sellSubcategories.length ? '選択してください' : '先にカテゴリを選択'}</option>
                  {sellSubcategories.map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
            </div>
            <label>商品の状態<select name="condition" defaultValue="目立った傷や汚れなし"><option>新品、未使用</option><option>未使用に近い</option><option>目立った傷や汚れなし</option><option>やや傷や汚れあり</option></select></label>
            <label>価格（円）<input name="price" type="number" min="1" required placeholder="3000" /></label>
            <label>写真URL <input name="imageUrl" type="url" placeholder="https://..." /></label>
            <label>商品説明<textarea name="description" rows={3} required placeholder="商品の魅力や状態を教えてください" /></label>
            <button className="ai-generate" type="button" title="商品情報をもとにAIが説明文案を作成します" onClick={(event) => void onGenerateDescription(event)} disabled={busy}><Icon name="sparkle" size={17} /> AIで説明文をつくる</button>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="form-submit" disabled={busy}>{busy ? '処理中…' : '出品する'}</button>
          </form>
          {!token && <p className="form-note">出品にはアカウント登録・ログインが必要です。</p>}
        </>
      )}
      {dialog === 'chat' && activeProduct && conversation && (
        <>
          <div className="chat-product">
            <img src={activeProduct.imageUrl} alt="" />
            <div><span>商品について質問</span><strong>{activeProduct.title}</strong><b>¥{activeProduct.price.toLocaleString()}</b></div>
          </div>
          <div className="message-list" aria-live="polite">
            {conversation.messages.length === 0
              ? <p className="chat-empty">こんにちは！商品の状態や発送について、気軽に聞いてみましょう。</p>
              : conversation.messages.map((message) => (
                <p className={`message-bubble ${message.senderId === user?.id ? 'mine' : ''}`} key={message.id}>{message.text}</p>
              ))}
          </div>
          <form className="message-form" onSubmit={(event) => void onSendMessage(event)}>
            <input name="message" maxLength={2000} required placeholder="メッセージを入力…" />
            <button aria-label="送信" disabled={busy}><Icon name="arrow" size={19} /></button>
          </form>
          {error && <p className="form-error" role="alert">{error}</p>}
        </>
      )}
    </section>
  </div>
  )
}

export default BrowseDialog
