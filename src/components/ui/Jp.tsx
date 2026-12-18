import type { CSSProperties, ReactNode } from 'react'
import { cx } from '@/lib/cx'
import { KanjiRuby } from './KanjiRuby'
import styles from './Jp.module.css'

type JpSize = 'kana' | 'word' | 'sentence' | 'inherit'

interface JpProps {
  children: ReactNode
  size?: JpSize
  as?: 'span' | 'p' | 'div'
  className?: string
  /**
   * Huruf tunggal atau gabungan (きょ) di kotak berukuran tetap: tidak patah baris, dan ukurannya mengecil sesuai
   * jumlah karakternya. Kotaknya mengatur `--glyph-size` (ukuran satu huruf) dan `--glyph-room` (lebar yang boleh
   * dipakai), bukan `font-size`.
   */
  glyph?: boolean
  style?: CSSProperties
}

export function Jp({
  children,
  size = 'inherit',
  as: Tag = 'span',
  className,
  glyph,
  style,
}: JpProps) {
  const chars = glyph && typeof children === 'string' ? [...children].length : 1
  return (
    <Tag
      lang="ja"
      translate="no"
      className={cx(glyph ? styles.glyph : styles[size], 'notranslate', className)}
      style={glyph ? ({ ...style, '--glyph-chars': chars } as CSSProperties) : style}
    >
      {typeof children === 'string' ? <KanjiRuby text={children} /> : children}
    </Tag>
  )
}
