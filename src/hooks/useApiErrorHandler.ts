import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { isApiError } from '../utils/apiClient'
import type { ErrorCode } from '../pages/ErrorPage'

type Options = {
  handleNotFound?: boolean
}

export const useApiErrorHandler = (fromPath: string, options: Options = {}) => {
  const { handleNotFound = false } = options
  const navigate = useNavigate()
  const [fatalError, setFatalError] = useState<ErrorCode | null>(null)
  const [error, setError] = useState('')

  const handleError = useCallback((reason: unknown, fallbackMessage: string) => {
    if (isApiError(reason)) {
      if (reason.status === 401) {
        navigate('/login', { state: { from: fromPath }, replace: true })
        return
      }
      if (reason.status === 403) {
        setFatalError(403)
        return
      }
      if (handleNotFound && reason.status === 404) {
        setFatalError(404)
        return
      }
      if (reason.status >= 500) {
        setFatalError(500)
        return
      }
    }
    setError(reason instanceof Error ? reason.message : fallbackMessage)
  }, [fromPath, handleNotFound, navigate])

  const clearErrors = useCallback(() => {
    setError('')
    setFatalError(null)
  }, [])

  return { error, setError, fatalError, setFatalError, handleError, clearErrors }
}
