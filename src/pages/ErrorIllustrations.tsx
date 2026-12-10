import type { ErrorCode } from './ErrorPage'

export const ErrorIllustration = ({ code }: { code: ErrorCode }) => {
  if (code === 403) {
    return (
      <div className="error-illus-wrapper">
        <div className="error-code is-403">403</div>
        <svg width="220" height="118" viewBox="0 0 220 118" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="110" cy="108" rx="100" ry="18" fill="#F8EFE2" />
          <ellipse cx="26" cy="54" rx="20" ry="13" fill="#F4E2C8" />
          <ellipse cx="42" cy="44" rx="17" ry="11" fill="#F4E2C8" />
          <ellipse cx="56" cy="51" rx="15" ry="11" fill="#F4E2C8" />
          <ellipse cx="164" cy="51" rx="15" ry="11" fill="#F4E2C8" />
          <ellipse cx="178" cy="44" rx="17" ry="11" fill="#F4E2C8" />
          <ellipse cx="194" cy="54" rx="20" ry="13" fill="#F4E2C8" />
          <path d="M90 54V42C90 31 99 22 110 22C121 22 130 31 130 42V54" stroke="#C88746" strokeWidth="8" strokeLinecap="round" />
          <rect x="78" y="50" width="64" height="48" rx="10" fill="#E3B178" />
          <circle cx="110" cy="70" r="6" fill="#FFFFFF" opacity="0.9" />
          <rect x="107" y="74" width="6" height="12" rx="3" fill="#FFFFFF" opacity="0.9" />
          <ellipse cx="46" cy="108" rx="30" ry="10" fill="#ECCBA4" />
          <ellipse cx="174" cy="108" rx="30" ry="10" fill="#ECCBA4" />
        </svg>
      </div>
    )
  }

  if (code === 500) {
    return (
      <div className="error-illus-wrapper">
        <div className="error-code is-500">500</div>
        <svg width="220" height="118" viewBox="0 0 220 118" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="110" cy="108" rx="100" ry="18" fill="#F9EAE7" />
          <ellipse cx="26" cy="54" rx="20" ry="13" fill="#F5D5D0" />
          <ellipse cx="42" cy="44" rx="17" ry="11" fill="#F5D5D0" />
          <ellipse cx="56" cy="51" rx="15" ry="11" fill="#F5D5D0" />
          <ellipse cx="164" cy="51" rx="15" ry="11" fill="#F5D5D0" />
          <ellipse cx="178" cy="44" rx="17" ry="11" fill="#F5D5D0" />
          <ellipse cx="194" cy="54" rx="20" ry="13" fill="#F5D5D0" />
          <rect x="74" y="28" width="72" height="28" rx="7" fill="#E29A91" />
          <rect x="74" y="62" width="72" height="28" rx="7" fill="#D57D73" />
          <circle cx="90" cy="42" r="4" fill="#FFFFFF" opacity="0.85" />
          <rect x="102" y="39" width="30" height="6" rx="3" fill="#FFFFFF" opacity="0.55" />
          <circle cx="90" cy="76" r="4" fill="#FFFFFF" opacity="0.85" />
          <rect x="102" y="73" width="30" height="6" rx="3" fill="#FFFFFF" opacity="0.55" />
          <circle cx="144" cy="30" r="13" fill="#B84438" />
          <text x="144" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill="#FFFFFF" fontFamily="sans-serif">!</text>
          <ellipse cx="46" cy="108" rx="30" ry="10" fill="#ECC0BA" />
          <ellipse cx="174" cy="108" rx="30" ry="10" fill="#ECC0BA" />
        </svg>
      </div>
    )
  }

  return (
    <div className="error-illus-wrapper">
      <div className="error-code is-404">404</div>
      <svg width="220" height="118" viewBox="0 0 220 118" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <ellipse cx="110" cy="108" rx="100" ry="18" fill="#EBF1E7" />
        <ellipse cx="26" cy="54" rx="20" ry="13" fill="#DCE8D7" />
        <ellipse cx="42" cy="44" rx="17" ry="11" fill="#DCE8D7" />
        <ellipse cx="56" cy="51" rx="15" ry="11" fill="#DCE8D7" />
        <ellipse cx="164" cy="51" rx="15" ry="11" fill="#DCE8D7" />
        <ellipse cx="178" cy="44" rx="17" ry="11" fill="#DCE8D7" />
        <ellipse cx="194" cy="54" rx="20" ry="13" fill="#DCE8D7" />
        <rect x="106" y="72" width="8" height="37" rx="2" fill="#8EAD87" />
        <rect x="75" y="26" width="70" height="50" rx="7" fill="#B4CBAF" />
        <polygon points="110,33 93,55 127,55" fill="#FFFFFF" opacity="0.65" />
        <text x="110" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill="#2F6048" fontFamily="sans-serif">!</text>
        <ellipse cx="46" cy="108" rx="30" ry="10" fill="#C4D6BF" />
        <ellipse cx="174" cy="108" rx="30" ry="10" fill="#C4D6BF" />
      </svg>
    </div>
  )
}
