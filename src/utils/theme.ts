export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

const THEME_STORAGE_KEY = 'nook-theme'

let mediaQuery: MediaQueryList | null = null
let mediaListener: (() => void) | null = null

export const getStoredTheme = (): ThemePreference => {
  if (typeof window === 'undefined') return 'system'
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  return 'system'
}

const resolveTheme = (preference: ThemePreference): ResolvedTheme => {
  if (preference === 'light' || preference === 'dark') return preference
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

const detachSystemListener = () => {
  if (mediaQuery && mediaListener) {
    mediaQuery.removeEventListener('change', mediaListener)
  }
  mediaQuery = null
  mediaListener = null
}

export const applyTheme = (preference: ThemePreference) => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return
  localStorage.setItem(THEME_STORAGE_KEY, preference)
  document.documentElement.dataset.theme = resolveTheme(preference)
  detachSystemListener()

  if (preference === 'system') {
    mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaListener = () => {
      document.documentElement.dataset.theme = resolveTheme('system')
    }
    mediaQuery.addEventListener('change', mediaListener)
  }
}

export const initTheme = () => {
  applyTheme(getStoredTheme())
}
