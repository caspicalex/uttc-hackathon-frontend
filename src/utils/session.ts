import type { User } from '../features/auth/types'

export type Session = {
  token: string
  user: User
}

export function getSession(): Session | null {
  const token = sessionStorage.getItem('nook-token')
  const storedUser = sessionStorage.getItem('nook-user')
  if (!token || !storedUser) return null

  try {
    const user = JSON.parse(storedUser) as User
    if (!user.id || !user.name || !user.email) return null
    return { token, user }
  } catch {
    return null
  }
}

export function saveSession(session: Session) {
  sessionStorage.setItem('nook-token', session.token)
  sessionStorage.setItem('nook-user', JSON.stringify(session.user))
  window.dispatchEvent(new Event('nook:session-changed'))
}

export function clearSession() {
  sessionStorage.removeItem('nook-token')
  sessionStorage.removeItem('nook-user')
  window.dispatchEvent(new Event('nook:session-changed'))
}

export function getFavorites(): string[] {
  try {
    const stored = JSON.parse(localStorage.getItem('nook-favorites') ?? '[]') as unknown
    return Array.isArray(stored) && stored.every((id) => typeof id === 'string') ? stored : []
  } catch {
    return []
  }
}
