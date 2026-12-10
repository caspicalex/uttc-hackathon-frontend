export type ThemeMode = 'light' | 'dark'

const THEME_STORAGE_KEY = 'nook-theme'

export const getStoredTheme = (): ThemeMode => {
  if (typeof window === 'undefined') return 'light'
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'dark' ? 'dark' : 'light'
}

export const applyTheme = (mode: ThemeMode) => {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = mode
  localStorage.setItem(THEME_STORAGE_KEY, mode)
}

export const initTheme = () => {
  applyTheme(getStoredTheme())
}
