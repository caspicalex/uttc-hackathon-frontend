import { useEffect, useState, type FormEvent } from 'react'
import { getShippingAddress, saveShippingAddress } from '../api/profile'
import type { ShippingAddress } from '../types'

const emptyAddress: ShippingAddress = {
  recipientName: '',
  postalCode: '',
  prefecture: '',
  city: '',
  addressLine1: '',
  addressLine2: '',
  phoneNumber: '',
}

export const useShippingAddressForm = (active: boolean, token: string) => {
  const [address, setAddress] = useState<ShippingAddress>(emptyAddress)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!active || !token) return
    let mounted = true
    setLoading(true)
    setError('')
    getShippingAddress(token)
      .then((value) => {
        if (mounted) setAddress({ ...emptyAddress, ...value })
      })
      .catch((reason: unknown) => {
        if (mounted) setError(reason instanceof Error ? reason.message : '住所情報を読み込めませんでした')
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => { mounted = false }
  }, [active, token])

  const updateField = (field: keyof ShippingAddress, value: string) => {
    setAddress((current) => ({ ...current, [field]: value }))
    setSaved(false)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSaved(false)
    try {
      const result = await saveShippingAddress(address, token)
      setAddress({ ...emptyAddress, ...result })
      setSaved(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '住所を保存できませんでした')
    } finally {
      setBusy(false)
    }
  }

  return { address, loading, busy, error, saved, updateField, submit }
}
