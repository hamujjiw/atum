import { Icon } from './Icon'

export function Mastery({
  level,
  size = 20,
  className,
  label,
}: {
  level: number
  size?: number
  className?: string
  label?: string
}) {
  if (level >= 6) return <Icon name="seal" size={size} className={className} label={label} />
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" opacity="0.25" />
      <circle
        cx="12"
        cy="12"
        r="9"
        pathLength="6"
        strokeDasharray={`${Math.max(0, Math.min(5, level))} 6`}
        transform="rotate(-90 12 12)"
      />
    </svg>
  )
}
