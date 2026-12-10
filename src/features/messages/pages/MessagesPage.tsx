import PageFrame from '../../../components/PageFrame'
import ErrorPage from '../../../pages/ErrorPage'
import ConversationPanel from '../components/ConversationPanel'
import ThreadList from '../components/ThreadList'
import { useMessagesInbox } from '../hooks/useMessagesInbox'
import { useMessagesParams } from '../hooks/useMessagesParams'
import '../messages.css'

const MessagesPage = () => {
  const { selectedId, productFilter, roleFilter, updateParams } = useMessagesParams()
  const {
    userId,
    totalThreadsCount,
    filteredThreads,
    counts,
    productMap,
    selectedThread,
    messages,
    loading,
    refreshing,
    busy,
    error,
    fatalError,
    sendMessage,
    toggleReaction,
    refreshNow,
  } = useMessagesInbox({ selectedId, productFilter, roleFilter, updateParams })

  if (fatalError) {
    return <ErrorPage code={fatalError} />
  }

  return (
    <PageFrame eyebrow="YOUR CONVERSATIONS" title="メッセージ" description="商品ごとの会話は購入前から取引完了まで同じスレッドで続きます。">
      {error && <p className="page-error messages-page-error" role="alert">{error}</p>}
      <section className="inbox-layout" aria-label="メッセージ一覧と会話">
        <ThreadList
          threads={filteredThreads}
          totalThreadsCount={totalThreadsCount}
          counts={counts}
          productMap={productMap}
          userId={userId}
          activeConversationId={selectedThread?.id ?? ''}
          roleFilter={roleFilter}
          productFilter={productFilter}
          loading={loading}
          onUpdateParams={updateParams}
        />
        <ConversationPanel
          thread={selectedThread}
          product={selectedThread ? productMap.get(selectedThread.productId) : undefined}
          messages={messages}
          userId={userId}
          roleFilter={roleFilter}
          productFilter={productFilter}
          filteredCount={filteredThreads.length}
          totalThreadsCount={totalThreadsCount}
          busy={busy}
          refreshing={refreshing}
          onSend={sendMessage}
          onToggleReaction={toggleReaction}
          onRefresh={refreshNow}
          onResetFilter={() => updateParams({ productId: '', role: 'all', conversationId: '' })}
        />
      </section>
    </PageFrame>
  )
}

export default MessagesPage
