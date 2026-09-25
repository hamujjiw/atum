import type { ReactNode } from 'react'
import { cx } from '@/lib/cx'
import styles from './Jp.module.css'

/** Ukuran huruf Jepang di area soal (PRD Bagian 5.2). */
export type JpSize = 'kana' | 'word' | 'sentence' | 'inherit'

interface JpProps {
  children: ReactNode
  size?: JpSize
  as?: 'span' | 'p' | 'div'
  className?: string
}

/** Pembungkus teks Jepang: selalu memberi `lang="ja"` agar dibaca dan dirender dengan benar. */
export function Jp({ children, size = 'inherit', as: Tag = 'span', className }: JpProps) {
  return (
    <Tag lang="ja" className={cx(styles[size], className)}>
      {children}
    </Tag>
  )
}
