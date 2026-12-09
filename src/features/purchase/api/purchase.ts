import { apiRequest } from '../../../utils/apiClient'
import { mapApiProduct, type ApiProduct } from '../../products/api/products'

export const purchaseProduct = async (productId: string, token: string) =>
  mapApiProduct(await apiRequest<ApiProduct>(`/api/products/${productId}/purchase`, {
    method: 'POST',
  }, token))
