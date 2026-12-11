type Props = {
  height?: number
}

const BrandLogo = ({ height = 36 }: Props) => (
  <svg
    className="brand-logo-svg"
    viewBox="0 0 368 96"
    height={height}
    aria-hidden="true"
    focusable="false"
  >
    {/* Symbol mark: flea-market price tag + subtle AI sparkle */}
    <g transform="translate(12, 18)">
      <rect
        x="0"
        y="0"
        width="56"
        height="56"
        rx="28"
        fill="var(--color-primary-soft)"
        stroke="var(--color-primary-soft-border)"
        strokeWidth="1.5"
      />
      <path
        fill="var(--color-primary)"
        d="M17.2 13.5h9.8c1.3 0 2.5.5 3.4 1.4l11.9 11.9c1.9 1.9 1.9 4.9 0 6.8l-8.7 8.7c-1.9 1.9-4.9 1.9-6.8 0L14.9 30.4c-.9-.9-1.4-2.1-1.4-3.4v-9.8c0-2 1.6-3.7 3.7-3.7Z"
      />
      <circle fill="var(--color-primary-soft)" cx="21.4" cy="21.4" r="2.4" />
      <path
        fill="var(--color-on-primary)"
        d="M31 24.3c.6 3.5 2 4.9 5.5 5.5-3.5.6-4.9 2-5.5 5.5-.6-3.5-2-4.9-5.5-5.5 3.5-.6 4.9-2 5.5-5.5Z"
      />
    </g>

    {/* Wordmark: "sotto." */}
    <g transform="translate(88, 2)">
      <path
        fill="none"
        stroke="var(--color-text)"
        strokeWidth="7.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M31 34.5c-2.6-3.4-7.2-5-12.2-5-6.6 0-11.3 3.2-11.3 7.8 0 4.9 4.5 6.8 11.7 8.1 7.6 1.4 12.6 3.5 12.6 9.1 0 5.6-5.3 9.2-12.7 9.2-5.9 0-10.8-2-13.4-5.7"
      />
      <path
        fill="none"
        stroke="var(--color-text)"
        strokeWidth="7.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M76 60.9A17 17 0 1 1 83 52.3L85.2 60.6Z"
      />
      <path
        fill="none"
        stroke="var(--color-text)"
        strokeWidth="7.4"
        strokeLinecap="round"
        d="M108 21.5L108 60.5"
      />
      <ellipse
        fill="var(--color-text)"
        cx="113.4"
        cy="60.0"
        rx="9.2"
        ry="6.6"
        transform="rotate(-14 113.4 60.0)"
      />
      <path
        fill="none"
        stroke="var(--color-text)"
        strokeWidth="7.4"
        strokeLinecap="round"
        d="M142 16.5L142 60.5"
      />
      <ellipse
        fill="var(--color-text)"
        cx="147.4"
        cy="60.0"
        rx="9.2"
        ry="6.6"
        transform="rotate(-14 147.4 60.0)"
      />
      <path
        fill="none"
        stroke="var(--color-text)"
        strokeWidth="8.2"
        strokeLinecap="round"
        d="M98.5 34.5 Q 125 28 154 26.5"
      />
      <path
        fill="none"
        stroke="var(--color-text)"
        strokeWidth="7.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M176 52.3A17 17 0 1 1 183 60.9L173.8 60.6Z"
      />
      <circle fill="var(--color-accent)" cx="227" cy="59.5" r="5.6" />
      <path
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.76"
        d="M14 77.5 Q 111 91 208 76.5"
      />
    </g>
  </svg>
)

export default BrandLogo
