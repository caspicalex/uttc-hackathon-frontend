type IconName = 'search' | 'heart' | 'bag' | 'sparkle' | 'message' | 'bell' | 'user' | 'close' | 'arrow' | 'leaf'

type Props = {
  name: IconName
  size?: number
}

const Icon = ({ name, size = 20 }: Props) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <use href={`/icons.svg#ui-${name}`} />
  </svg>
)

export default Icon
