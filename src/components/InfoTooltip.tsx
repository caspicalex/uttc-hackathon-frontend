type Props = {
  text: string
  label?: string
  placement?: 'top' | 'bottom'
  align?: 'left' | 'center' | 'right'
}

const InfoTooltip = ({
  text,
  label = '補足情報を表示',
  placement = 'bottom',
  align = 'right',
}: Props) => (
  <span className={`info-tooltip info-tooltip-${placement} info-tooltip-${align}`}>
    <button
      type="button"
      className="info-tooltip-trigger"
      aria-label={label}
      onClick={(event) => event.preventDefault()}
    >
      ?
    </button>
    <span className="info-tooltip-bubble" role="tooltip">
      {text}
    </span>
  </span>
)

export default InfoTooltip
