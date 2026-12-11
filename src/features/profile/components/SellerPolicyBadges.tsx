import type { PolicyChoice } from '../api/preferences'

type Props = {
  noPets?: boolean
  nonSmoker?: boolean
  instantBuyPolicy?: PolicyChoice | string
  priceNegotiationPolicy?: PolicyChoice | string
}

const SellerPolicyBadges = ({
  noPets,
  nonSmoker,
  instantBuyPolicy,
  priceNegotiationPolicy,
}: Props) => {
  const hasAny =
    Boolean(noPets) ||
    Boolean(nonSmoker) ||
    instantBuyPolicy === 'ok' ||
    instantBuyPolicy === 'ng' ||
    priceNegotiationPolicy === 'ok' ||
    priceNegotiationPolicy === 'ng'

  if (!hasAny) return null

  return (
    <>
      {noPets && <span className="seller-policy-badge is-blue">ペットなし</span>}
      {nonSmoker && <span className="seller-policy-badge is-blue">喫煙者なし</span>}
      {instantBuyPolicy === 'ok' && <span className="seller-policy-badge is-blue">即購入OK</span>}
      {instantBuyPolicy === 'ng' && <span className="seller-policy-badge is-red">即購入NG</span>}
      {priceNegotiationPolicy === 'ok' && <span className="seller-policy-badge is-blue">値下げOK</span>}
      {priceNegotiationPolicy === 'ng' && <span className="seller-policy-badge is-red">値下げNG</span>}
    </>
  )
}

export default SellerPolicyBadges
