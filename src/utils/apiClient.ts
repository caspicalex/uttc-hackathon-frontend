const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? (import.meta.env.DEV ? 'http://localhost:8080' : '')).replace(/\/+$/, '')

export const apiRequest = async <T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> => {
  const headers = new Headers(options.headers)
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  if (!API_BASE_URL) {
    throw new Error('API接続先が未設定です。VITE_API_BASE_URLを設定してください。')
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
  } catch (reason) {
    if (reason instanceof TypeError) {
      throw new Error('APIに接続できません。API接続先URLとバックエンドのCORS設定を確認してください。')
    }
    throw reason
  }
  const payload: unknown = await response.json()
  if (!response.ok) {
    const message = typeof payload === 'object' && payload !== null && 'error' in payload && typeof payload.error === 'string'
      ? payload.error
      : `APIエラー (${response.status})`
    throw new Error(message)
  }
  return payload as T
}
