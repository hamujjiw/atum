import type { ButtonHTMLAttributes, Ref } from 'react'
import { cx } from '@/lib/cx'
import { Icon, type IconName } from './Icon'
import styles from './IconButton.module.css'

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: IconName
  /** Label aksesibel dalam bahasa Indonesia, wajib karena tombol tidak punya teks. */
  label: string
  variant?: 'ghost' | 'soft'
  ref?: Ref<HTMLButtonElement>
}

export function IconButton({
  icon,
  label,
  variant = 'ghost',
  className,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cx(styles.iconButton, styles[variant], className)}
      {...rest}
    >
      <Icon name={icon} />
    </button>
  )
}
