const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:8080' : '')).replace(/\/+$/, '')

const getApiBaseUrl = () => {
  if (!API_BASE_URL) {
    throw new Error('API接続先が未設定です。VITE_API_BASE_URLを設定してください。')
  }
  return API_BASE_URL
}

const readResponse = async <T>(response: Response): Promise<T> => {
  const rawText = await response.text()
  let payload: unknown = null
  if (rawText) {
    try {
      payload = JSON.parse(rawText) as unknown
    } catch {
      if (!response.ok) {
        throw new Error(`APIエラー (${response.status}): ${rawText.trim() || 'エンドポイントが見つかりません'}`)
      }
      throw new Error('APIからの応答形式が不正です。')
    }
  }
  if (!response.ok) {
    const message = typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string'
      ? payload.error
      : `APIエラー (${response.status})`
    throw new Error(message)
  }
  return payload as T
}

const fetchApi = async <T>(path: string, options: RequestInit) => {
  let response: Response
  try {
    response = await fetch(`${getApiBaseUrl()}${path}`, { ...options, headers: options.headers })
  } catch (reason) {
    if (reason instanceof TypeError) {
      throw new Error('APIに接続できません。API接続先URLとバックエンドのCORS設定を確認してください。')
    }
    throw reason
  }
  return readResponse<T>(response)
}

export const apiRequest = async <T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> => {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  return fetchApi<T>(path, { ...options, headers })
}

export const apiUpload = async <T>(path: string, body: FormData, token: string) => {
  const headers = new Headers({ Authorization: `Bearer ${token}` })
  return fetchApi<T>(path, { method: 'POST', body, headers })
}
