import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { parseRoleFilter, type RoleFilter } from '../utils/threadSelectors'

export type MessagesParamUpdate = {
  conversationId?: string
  productId?: string
  role?: RoleFilter
}

export const useMessagesParams = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedId = searchParams.get('conversationId') ?? ''
  const productFilter = searchParams.get('productId') ?? ''
  const roleFilter = parseRoleFilter(searchParams.get('role'))

  const updateParams = useCallback((next: MessagesParamUpdate, replace = false) => {
    const params = new URLSearchParams()
    const nextConversationId = next.conversationId !== undefined ? next.conversationId : selectedId
    const nextProductId = next.productId !== undefined ? next.productId : productFilter
    const nextRole = next.role !== undefined ? next.role : roleFilter
    if (nextConversationId) params.set('conversationId', nextConversationId)
    if (nextProductId) params.set('productId', nextProductId)
    if (nextRole !== 'all') params.set('role', nextRole)
    setSearchParams(params, { replace })
  }, [productFilter, roleFilter, selectedId, setSearchParams])

  return { selectedId, productFilter, roleFilter, updateParams }
}
