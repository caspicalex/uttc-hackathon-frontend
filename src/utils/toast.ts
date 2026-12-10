export type ToastTone = 'info' | 'warning' | 'error'

export type ToastPayload = {
  message: string
  tone?: ToastTone
}

const TOAST_EVENT = 'nook:toast'

export const showToast = (message: string, tone: ToastTone = 'info') => {
  if (typeof window === 'undefined' || !message.trim()) return
  window.dispatchEvent(new CustomEvent<ToastPayload>(TOAST_EVENT, {
    detail: { message, tone },
  }))
}

export const subscribeToast = (listener: (payload: ToastPayload) => void) => {
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<ToastPayload>).detail
    if (detail?.message) listener(detail)
  }
  window.addEventListener(TOAST_EVENT, handler)
  return () => window.removeEventListener(TOAST_EVENT, handler)
}
