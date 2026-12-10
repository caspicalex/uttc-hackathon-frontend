import type { FormEvent } from 'react'
import type { ShippingAddress } from '../types'

type Props = {
  address: ShippingAddress
  loading: boolean
  busy: boolean
  error: string
  saved: boolean
  onChange(field: keyof ShippingAddress, value: string): void
  onSubmit(event: FormEvent<HTMLFormElement>): void
}

const ProfileAddressTab = ({ address, loading, busy, error, saved, onChange, onSubmit }: Props) => (
  <form className="page-card address-form" onSubmit={onSubmit}>
    {loading ? <p>住所情報を読み込んでいます…</p> : (
      <>
        <div className="address-form-grid">
          <label>お届け先氏名<input value={address.recipientName} onChange={(event) => onChange('recipientName', event.target.value)} maxLength={100} required /></label>
          <label>電話番号<input type="tel" value={address.phoneNumber} onChange={(event) => onChange('phoneNumber', event.target.value)} maxLength={20} autoComplete="tel" required /></label>
          <label>郵便番号<input value={address.postalCode} onChange={(event) => onChange('postalCode', event.target.value)} maxLength={8} placeholder="123-4567" autoComplete="postal-code" required /></label>
          <label>都道府県<input value={address.prefecture} onChange={(event) => onChange('prefecture', event.target.value)} maxLength={20} autoComplete="address-level1" required /></label>
          <label className="address-form-wide">市区町村<input value={address.city} onChange={(event) => onChange('city', event.target.value)} maxLength={100} autoComplete="address-level2" required /></label>
          <label className="address-form-wide">番地<input value={address.addressLine1} onChange={(event) => onChange('addressLine1', event.target.value)} maxLength={255} autoComplete="street-address" required /></label>
          <label className="address-form-wide">建物名・部屋番号（任意）<input value={address.addressLine2} onChange={(event) => onChange('addressLine2', event.target.value)} maxLength={255} /></label>
        </div>
        {error && <p className="page-error" role="alert">{error}</p>}
        {saved && <p className="form-success" role="status">お届け先住所を保存しました。</p>}
        <button className="primary-button" disabled={busy}>{busy ? '保存中…' : '住所を保存する'}</button>
      </>
    )}
  </form>
)

export default ProfileAddressTab
