import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './Jp.module.css'

export type JpSize = 'kana' | 'word' | 'sentence' | 'inherit'

interface JpProps {
  children: ReactNode
  size?: JpSize
  as?: 'span' | 'p' | 'div'
  className?: string
}

export function Jp({ children, size = 'inherit', as: Tag = 'span', className }: JpProps) {
  return (
    <Tag lang="ja" className={cx(styles[size], className)}>
      {children}
    </Tag>
  )
}
