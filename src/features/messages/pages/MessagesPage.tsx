import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageFrame from '../../../components/PageFrame'
import { getConversations, getMessages, sendMessage } from '../api/messages'
import type { Conversation, Message } from '../types'
import { getProduct, getProducts } from '../../products/api/products'
import type { Product } from '../../products/types'
import { getSession } from '../../../utils/session'
import { isConversationUnread, markConversationRead } from '../../../utils/messageReadState'
import { bottomNavIcons } from '../../../components/icons'
import '../messages.css'

const MESSAGE_POLL_INTERVAL_MS = 5 * 60 * 1000

const MessagesPage = () => {
  const session = getSession()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedId = searchParams.get('conversationId') ?? ''
  const [threads, setThreads] = useState<Conversation[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const refreshRef = useRef<((includeThreads?: boolean) => Promise<void>) | null>(null)
  const token = session?.token ?? ''
  const userId = session?.user.id ?? ''
  const selectedThread = threads.find((thread) => thread.id === selectedId)
  const selectedProductId = selectedThread?.productId
  const selectedProduct = products.find((item) => item.id === selectedProductId)

  useEffect(() => {
    if (!token) {
      navigate('/login', { state: { from: '/messages' }, replace: true })
      return
    }
    let active = true
    Promise.all([getConversations(token), getProducts()])
      .then(([conversationList, productList]) => {
        if (!active) return
        setThreads(conversationList)
        setProducts(productList)
        if (!selectedId && conversationList[0]) {
          setSearchParams({ conversationId: conversationList[0].id }, { replace: true })
        }
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'メッセージ一覧を読み込めませんでした')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [navigate, selectedId, setSearchParams, token])

  useEffect(() => {
    if (!selectedProductId || selectedProduct) return
    let active = true
    getProduct(selectedProductId)
      .then((product) => {
        if (active) setProducts((current) => current.some((item) => item.id === product.id)
          ? current
          : [...current, product])
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : '会話の商品情報を読み込めませんでした')
      })
    return () => { active = false }
  }, [selectedProduct, selectedProductId])

  useEffect(() => {
    if (!token || !selectedId) {
      refreshRef.current = null
      setMessages([])
      return
    }
    let active = true
    let inFlight = false
    const refresh = async (includeThreads = false) => {
      if (inFlight) return
      inFlight = true
      if (includeThreads) setRefreshing(true)
      try {
        const [latest, conversationList] = includeThreads
          ? await Promise.all([getMessages(selectedId, token), getConversations(token)])
          : [await getMessages(selectedId, token), null]
        if (active) {
          setMessages(latest)
          markConversationRead(selectedId, userId, latest.at(-1)?.id)
          setThreads((current) => (conversationList ?? current).map((thread) => thread.id === selectedId
            ? { ...thread, messages: latest }
            : thread))
          setError('')
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'メッセージを更新できませんでした')
      } finally {
        inFlight = false
        if (active && includeThreads) setRefreshing(false)
      }
    }
    refreshRef.current = refresh
    void refresh()
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, MESSAGE_POLL_INTERVAL_MS)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void refresh()
    }
    const handleFocus = () => {
      void refresh()
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('focus', handleFocus)
    return () => {
      active = false
      refreshRef.current = null
      setRefreshing(false)
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('focus', handleFocus)
    }
  }, [selectedId, token, userId])

  const orderedThreads = useMemo(() => [...threads].sort((a, b) => {
    const aTime = a.messages.at(-1)?.createdAt ?? ''
    const bTime = b.messages.at(-1)?.createdAt ?? ''
    return bTime.localeCompare(aTime)
  }), [threads])

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedId || !draft.trim()) return
    setBusy(true)
    setError('')
    try {
      const sent = await sendMessage(selectedId, draft.trim(), token)
      setMessages((current) => [...current, sent])
      setThreads((current) => current.map((thread) => thread.id === selectedId
        ? { ...thread, messages: [...thread.messages, sent] }
        : thread))
      markConversationRead(selectedId, userId, sent.id)
      setDraft('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '送信できませんでした')
    } finally {
      setBusy(false)
    }

  }

  return (
    <PageFrame eyebrow="YOUR CONVERSATIONS" title="メッセージ" description="商品ごとの会話は購入前から取引完了まで同じスレッドで続きます。">
      {error && <p className="page-error messages-page-error" role="alert">{error}</p>}
      <section className="inbox-layout" aria-label="メッセージ一覧と会話">
        <aside className="thread-list" aria-label="会話一覧">
          <h2>会話一覧 <span>{threads.length}</span></h2>
          {loading && <p className="thread-empty">読み込み中…</p>}
          {!loading && orderedThreads.length === 0 && (
            <div className="thread-empty thread-empty-action">
              <p>会話は商品ごとに作成されます。商品を開いただけでは始まらないため、商品一覧の「メッセージする」から出品者に連絡してください。</p>
              <Link className="secondary-button" to="/browse#items">商品を探す</Link>
            </div>
          )}
          {orderedThreads.map((thread) => {
            const item = products.find((product) => product.id === thread.productId)
            const otherName = session?.user.id === thread.sellerId ? thread.buyerName : thread.sellerName
            const unread = isConversationUnread(thread, userId)
            return (
              <button
                className={`thread-option${thread.id === selectedId ? ' selected' : ''}${unread ? ' unread' : ''}`}
                key={thread.id}
                onClick={() => setSearchParams({ conversationId: thread.id })}
              >
                <span className="thread-avatar">{otherName.slice(0, 1)}</span>
                <span className="thread-summary">
                  <strong>{otherName}{unread && <i className="thread-unread-dot" aria-label="未読" />}</strong>
                  <small>{item?.title ?? '商品'}</small>
                  <small className="thread-last">{thread.messages.at(-1)?.text ?? '会話を始めましょう'}</small>
                </span>
              </button>
            )
          })}
        </aside>
        <section className="conversation-panel" aria-label="選択中の会話">
          {selectedThread ? (
            <>
              <header className="conversation-header">
                <div><strong>{session?.user.id === selectedThread.sellerId ? selectedThread.buyerName : selectedThread.sellerName}</strong><small>この商品についての会話</small></div>
                {selectedProduct && <Link to={`/purchase/${selectedProduct.id}`}>商品を見る ↗</Link>}
              </header>
              <div className="conversation-product">
                <img src={selectedProduct?.imageUrl || '/placeholder.svg'} alt="" />
                <div><small>商品</small><strong>{selectedProduct?.title ?? '商品情報を読み込めません'}</strong></div>
                {selectedProduct && <b>¥{selectedProduct.price.toLocaleString()}</b>}
              </div>
              <div className="conversation-messages" aria-live="polite">
                {messages.length === 0
                  ? <p className="conversation-intro">商品について気になることや、発送・受け取りの相談をしてみましょう。</p>
                  : messages.map((message) => (
                    <article className={`chat-message${message.senderId === session?.user.id ? ' mine' : ''}`} key={message.id}>
                      <span>{message.senderName}</span><p>{message.text}</p>
                      <time>{new Date(message.createdAt).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</time>
                    </article>
                  ))}
              </div>
              <form className="conversation-form" onSubmit={(event) => void send(event)}>
                <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder="メッセージを入力…" aria-label="メッセージ" required />
                <button className="primary-button" disabled={busy || !draft.trim()}>{busy ? '送信中…' : '送信'}</button>
              </form>
              <div className="conversation-status">
                <p className="polling-note">メッセージは約5分ごとに自動更新されます。</p>
                <button
                  className="text-button conversation-refresh"
                  type="button"
                  disabled={refreshing}
                  onClick={() => void refreshRef.current?.(true)}
                >
                  {refreshing ? '更新中…' : '今すぐ更新'}
                </button>
              </div>
            </>
          ) : (
            <div className="conversation-placeholder">
              <span aria-hidden="true">{bottomNavIcons['メッセージ']}</span>
              <h2>{threads.length ? '会話を選択してください' : '商品から会話を始めましょう'}</h2>
              <p>商品を開いただけでは会話は作成されません。商品一覧または商品詳細のメッセージボタンからスレッドを作り、最初のメッセージを送信してください。</p>
              {!threads.length && <Link className="primary-button" to="/browse#items">商品を探してメッセージする</Link>}
            </div>
          )}
        </section>
      </section>
    </PageFrame>
  )
}

export default MessagesPage
