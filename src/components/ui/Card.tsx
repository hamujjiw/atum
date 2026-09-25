import type { HTMLAttributes, ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './Card.module.css'

interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  as?: 'div' | 'section' | 'article'
  /** Judul kartu 18 px (PRD Bagian 5.2). */
  title?: ReactNode
  padding?: 'md' | 'lg'
}

export function Card({
  as: Tag = 'div',
  title,
  padding = 'md',
  className,
  children,
  ...rest
}: CardProps) {
  return (
    <Tag className={cx(styles.card, styles[padding], className)} {...rest}>
      {title && <h3 className={styles.title}>{title}</h3>}
      {children}
    </Tag>
  )
}
