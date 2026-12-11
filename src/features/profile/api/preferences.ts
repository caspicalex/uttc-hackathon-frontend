import { apiRequest } from '../../../utils/apiClient'

export type PolicyChoice = 'unset' | 'ok' | 'ng'

export type UserPreferences = {
  sendReadReceipts: boolean
  aiAutoReplyEnabled: boolean
  aiShareScheduleEnabled: boolean
  aiScheduleNote: string
  aiFaqNote: string
  noPets: boolean
  nonSmoker: boolean
  instantBuyPolicy: PolicyChoice
  priceNegotiationPolicy: PolicyChoice
}

export const defaultUserPreferences: UserPreferences = {
  sendReadReceipts: true,
  aiAutoReplyEnabled: false,
  aiShareScheduleEnabled: false,
  aiScheduleNote: '',
  aiFaqNote: '',
  noPets: false,
  nonSmoker: false,
  instantBuyPolicy: 'unset',
  priceNegotiationPolicy: 'unset',
}

export const getUserPreferences = (token: string) =>
  apiRequest<UserPreferences>('/api/me/preferences', {}, token)

export const updateUserPreferences = (patch: Partial<UserPreferences>, token: string) =>
  apiRequest<UserPreferences>('/api/me/preferences', {
    method: 'PUT',
    body: JSON.stringify(patch),
  }, token)

export const buildSellerNotesFromPreferences = (prefs: Partial<UserPreferences>): string[] => {
  const notes: string[] = []
  if (prefs.noPets && prefs.nonSmoker) {
    notes.push('ペット、喫煙者はいません。')
  } else {
    if (prefs.noPets) notes.push('ペットはいません。')
    if (prefs.nonSmoker) notes.push('喫煙者はいません。')
  }
  if (prefs.instantBuyPolicy === 'ok') {
    notes.push('即購入OKです。')
  } else if (prefs.instantBuyPolicy === 'ng') {
    notes.push('ご購入前に一言コメントをお願いいたします。')
  }
  if (prefs.priceNegotiationPolicy === 'ok') {
    notes.push('お値下げ相談OKです。')
  } else if (prefs.priceNegotiationPolicy === 'ng') {
    notes.push('お値下げ交渉はご遠慮ください。')
  }
  return notes
}
