import { cx } from '@/lib/cx'
import { PAW_PAD, PAW_TOES } from './pawShape'
import styles from './Paw.module.css'

interface PawProps {
  size?: number
  filled?: number
  label?: string
  className?: string
}

export function Paw({ size = 24, filled = 5, label, className }: PawProps) {
  return (
    <svg
      viewBox="6 10 52 50"
      width={size}
      height={size}
      className={cx(styles.paw, className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {PAW_TOES.map((toe, index) => (
        <ellipse
          key={toe.cx}
          cx={toe.cx}
          cy={toe.cy}
          rx={toe.rx}
          ry={toe.ry}
          transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}
          className={cx(index >= filled && styles.off)}
        />
      ))}
      <path d={PAW_PAD} className={cx(filled < 5 && styles.off)} />
    </svg>
  )
}
