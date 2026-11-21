import { glyphs } from './iconGlyphs'

export type IconName = keyof typeof glyphs

interface IconProps {
  name: IconName
  size?: number
  strokeWidth?: number
  className?: string
  label?: string
}

export function Icon({ name, size = 24, strokeWidth = 2.4, className, label }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {glyphs[name]}
    </svg>
  )
}
