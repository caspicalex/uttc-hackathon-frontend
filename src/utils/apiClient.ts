import { clearSession } from './session'
import { showToast } from './toast'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:8080' : '')).replace(/\/+$/, '')

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export const isApiError = (reason: unknown): reason is ApiError =>
  reason instanceof ApiError

const getApiBaseUrl = () => {
  if (!API_BASE_URL) {
    throw new Error('API接続先が未設定です。VITE_API_BASE_URLを設定してください。')
  }
  return API_BASE_URL
}

const defaultStatusMessage = (status: number) => {
  if (status === 401) return 'セッションの有効期限が切れました。再度ログインしてください。'
  if (status === 403) return 'アクセス権限がありません。'
  if (status === 404) return '対象のデータが見つかりませんでした。'
  if (status === 409) return '他の操作と競合しました。最新の状態をご確認ください。'
  if (status === 429 || status === 503) return 'アクセスが集中しています。しばらく時間をおいて再度お試しください。'
  if (status >= 500) return 'サーバーエラーが発生しました。時間をおいて再度お試しください。'
  return `APIエラー (${status})`
}

const readResponse = async <T>(response: Response, hadAuthToken: boolean): Promise<T> => {
  const rawText = await response.text()
  let payload: unknown = null
  if (rawText) {
    try {
      payload = JSON.parse(rawText) as unknown
    } catch {
      if (!response.ok) {
        const message = defaultStatusMessage(response.status)
        throw new ApiError(response.status, message)
      }
      throw new Error('APIからの応答形式が不正です。')
    }
  }
  if (!response.ok) {
    const serverMessage = typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string'
      ? payload.error
      : ''
    const message = serverMessage || defaultStatusMessage(response.status)

    if (response.status === 401 && hadAuthToken) {
      clearSession()
      showToast('ログインが必要です。再度ログインしてください。', 'warning')
    } else if (response.status === 409) {
      showToast(message, 'warning')
    } else if (response.status === 429 || response.status === 503) {
      showToast('時間をおいて再度お試しください。', 'warning')
    }

    throw new ApiError(response.status, message)
  }
  return payload as T
}

const fetchApi = async <T>(path: string, options: RequestInit, hadAuthToken: boolean) => {
  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, { ...options, headers: options.headers })
  } catch (reason) {
    if (reason instanceof TypeError) {
      throw new Error('APIに接続できません。API接続先URLとバックエンドのCORS設定を確認してください。')
    }
    throw reason
  }
  return readResponse<T>(response, hadAuthToken)
}

export const apiRequest = async <T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> => {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  return fetchApi<T>(path, { ...options, headers }, Boolean(token))
}

export const apiUpload = async <T>(path: string, body: FormData, token: string) => {
  const headers = new Headers({ Authorization: `Bearer ${token}` })
  return fetchApi<T>(path, { method: 'POST', body, headers }, Boolean(token))
}
