import { useEffect, useState } from 'react'
import { subscribeToast, type ToastPayload } from '../utils/toast'

const GlobalToast = () => {
  const [toast, setToast] = useState<ToastPayload | null>(null)

  useEffect(() => {
    let timer: number | undefined
    const unsubscribe = subscribeToast((payload) => {
      setToast(payload)
      if (timer) window.clearTimeout(timer)
      timer = window.setTimeout(() => setToast(null), 4000)
    })
    return () => {
      unsubscribe()
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  if (!toast) return null

  return (
    <div
      className={`toast global-toast is-${toast.tone ?? 'info'}`}
      role={toast.tone === 'error' ? 'alert' : 'status'}
    >
      {toast.message}
    </div>
  )
}

export default GlobalToast
