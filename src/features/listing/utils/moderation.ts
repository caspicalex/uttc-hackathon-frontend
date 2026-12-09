const ETHICAL_VIOLATION_PATTERN = /(生き物|動物|ペット|生体|倫理|animal|pet|living|creature|犬|猫|鳥|魚|虫)/i

export const isEthicalViolation = (category: string, reason: string) =>
  ETHICAL_VIOLATION_PATTERN.test(`${category} ${reason}`)

export const formatModerationReason = (rawReason: string) => {
  const trimmed = rawReason.trim()
  if (!trimmed) return ''
  if (/禁止されているため。?$/.test(trimmed)) {
    return trimmed.replace(/禁止されているため。?$/, '禁止されています。')
  }
  if (/ているため。?$/.test(trimmed)) {
    return trimmed.replace(/ているため。?$/, 'ています。')
  }
  if (/該当するため。?$/.test(trimmed)) {
    return trimmed.replace(/該当するため。?$/, '該当します。')
  }
  if (/ため。?$/.test(trimmed)) {
    return trimmed.replace(/ため。?$/, 'ため、出品をお控えください。')
  }
  return /[。！？.!?]$/.test(trimmed) ? trimmed : `${trimmed}。`
}
