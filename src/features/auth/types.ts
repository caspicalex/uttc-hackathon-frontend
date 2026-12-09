export type User = {
  id: string
  name: string
  email: string
  avatarData?: string
}

export type AuthResult = {
  token: string
  user: User
}
