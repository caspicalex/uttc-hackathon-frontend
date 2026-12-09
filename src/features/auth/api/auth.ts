import { apiRequest } from '../../../utils/apiClient'
import type { AuthResult } from '../types'

type ApiUser = Omit<AuthResult['user'], 'name'> & { username: string }

export const authenticate = async (mode: 'login' | 'register', input: {
  name?: string
  email: string
  password: string
}): Promise<AuthResult> => {
  const body = mode === 'register'
    ? { username: input.name, email: input.email, password: input.password }
    : { email: input.email, password: input.password }
  const result = await apiRequest<{ token: string; user: ApiUser }>(`/api/auth/${mode}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return {
    token: result.token,
    user: {
      id: result.user.id,
      name: result.user.username,
      email: result.user.email,
      ...(result.user.avatarData ? { avatarData: result.user.avatarData } : {}),
    },
  }
}
