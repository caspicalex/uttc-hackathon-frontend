import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import PageFrame from '../components/PageFrame'
import { api } from '../lib/api'
import type { Conversation, Message, Product } from '../lib/api'
import { getSession } from '../lib/session'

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
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const token = session?.token ?? ''
  const selectedThread = threads.find((thread) => thread.id === selectedId)
  const selectedProductId = selectedThread?.productId
  const selectedProduct = products.find((item) => item.id === selectedProductId)

  useEffect(() => {
    if (!token) {
      navigate('/login', { state: { from: '/messages' }, replace: true })
      return
    }
    let active = true
    Promise.all([api.conversations(token), api.products()])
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
    api.product(selectedProductId)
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
      setMessages([])
      return
    }
    let active = true
    let inFlight = false
    const refresh = async () => {
      if (inFlight) return
      inFlight = true
      try {
        const latest = await api.messages(selectedId, token)
        if (active) {
          setMessages(latest)
          setThreads((current) => current.map((thread) => thread.id === selectedId
            ? { ...thread, messages: latest }
            : thread))
        }
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : 'メッセージを更新できませんでした')
      } finally {
        inFlight = false
      }
    }
    void refresh()
    const timer = window.setInterval(() => void refresh(), 3000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [selectedId, token])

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
      const sent = await api.sendMessage(selectedId, draft.trim(), token)
      setMessages((current) => [...current, sent])
      setThreads((current) => current.map((thread) => thread.id === selectedId
        ? { ...thread, messages: [...thread.messages, sent] }
        : thread))
      setDraft('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '送信できませんでした')
    } finally {
      setBusy(false)
    }

  }

  return (
    <PageFrame eyebrow="YOUR CONVERSATIONS" title="メッセージ" description="商品ごとの会話は購入前から取引完了まで同じスレッドで続きます。">
      <section className="inbox-layout" aria-label="メッセージ一覧と会話">
        <aside className="thread-list" aria-label="会話一覧">
          <h2>会話一覧 <span>{threads.length}</span></h2>
          {loading && <p className="thread-empty">読み込み中…</p>}
          {!loading && orderedThreads.length === 0 && (
            <p className="thread-empty">まだ会話はありません。<Link to="/browse">商品を探す</Link></p>
          )}
          {orderedThreads.map((thread) => {
            const item = products.find((product) => product.id === thread.productId)
            const otherName = session?.user.id === thread.sellerId ? thread.buyerName : thread.sellerName
            return (
              <button
                className={`thread-option${thread.id === selectedId ? ' selected' : ''}`}
                key={thread.id}
                onClick={() => setSearchParams({ conversationId: thread.id })}
              >
                <span className="thread-avatar">{otherName.slice(0, 1)}</span>
                <span className="thread-summary">
                  <strong>{otherName}</strong>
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
              {error && <p className="page-error conversation-error" role="alert">{error}</p>}
              <form className="conversation-form" onSubmit={(event) => void send(event)}>
                <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={2000} placeholder="メッセージを入力…" aria-label="メッセージ" required />
                <button className="primary-button" disabled={busy || !draft.trim()}>{busy ? '送信中…' : '送信'}</button>
              </form>
              <p className="polling-note">メッセージは約3秒ごとに更新されます。</p>
            </>
          ) : (
            <div className="conversation-placeholder"><span>▤</span><h2>会話を選択してください</h2><p>出品者に質問すると、ここに会話が表示されます。</p></div>
          )}
        </section>
      </section>
    </PageFrame>
  )
}

export default MessagesPage
