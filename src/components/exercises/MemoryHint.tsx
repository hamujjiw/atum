import { Fragment, type ReactNode } from 'react'
import { memoryOf, useMemory, useOpenedLetterData, type Memory } from '@/hooks/useMemory'
import { cx } from '@/lib/cx'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import styles from './MemoryHint.module.css'

const JAPANESE = /([\u3040-\u30ff\u4e00-\u9fff]+)/

/** Tanpa furigana: hanya bentuk hurufnya yang dibahas. */
function Glyph({ text }: { text: string }) {
  return (
    <span lang="ja" translate="no">
      {text}
    </span>
  )
}

/** Teks petunjuk: *KA* ditebalkan, huruf Jepang memakai font Jepang. */
function Line({ text }: { text: string }) {
  return text.split('*').map((part, index) => {
    const content = part
      .split(JAPANESE)
      .map((piece, at) => (JAPANESE.test(piece) ? <Glyph key={at} text={piece} /> : piece))
    return index % 2 ? <b key={index}>{content}</b> : <Fragment key={index}>{content}</Fragment>
  })
}

const PART = { a: styles.partA, b: styles.partB, c: styles.partC } as Record<string, string>

function Picture({ memory: { hint, paths, ghost } }: { memory: Memory }) {
  const art = 'art' in hint ? hint.art : undefined
  const map = 'map' in hint ? hint.map : undefined
  return (
    <svg viewBox="0 0 109 109" className={styles.picture} aria-hidden="true">
      {art && <g dangerouslySetInnerHTML={{ __html: art }} />}
      {ghost?.map((d) => (
        <path key={d} d={d} className={styles.ghost} />
      ))}
      {paths.map((d, index) => (
        <path
          key={d}
          d={d}
          className={cx(
            styles.stroke,
            map && (PART[map.charAt(index)] ?? styles.neutral),
            paths.length > 9 && styles.fine,
          )}
        />
      ))}
    </svg>
  )
}

/** Judul dan kalimat dalam bahasa pengguna; nama bagian kanji berwarna sama dengan goresannya. */
function wording({ hint }: Memory): { title: ReactNode; note: string } {
  const locale = localeService.locale
  if (!('parts' in hint)) {
    const [title, note] = hint[locale]
    return { title: <Line text={title} />, note }
  }
  const title = hint.parts.map(([glyph, id, en], index) => (
    <Fragment key={index}>
      {index > 0 && ' + '}
      <span className={cx(styles.part, PART['abc'.charAt(index)])}>
        {glyph && <Glyph text={glyph} />} {locale === 'id' ? id : en}
      </span>
    </Fragment>
  ))
  return { title, note: hint[locale] }
}

/** Gambarnya saja; ubinnya sudah berukuran tetap selama dimuat. */
export function MemoryTile({ letter, type }: { letter: string; type: 'kana' | 'kanji' }) {
  const memory = useMemory(letter, type)
  return memory ? <Picture memory={memory} /> : <span className={styles.picture} />
}

/** Kotak kecil di lembar huruf. */
export function MemoryHint({ letter, type }: { letter: string; type: 'kana' | 'kanji' }) {
  const memory = memoryOf(useOpenedLetterData(type), letter)
  if (!memory) return null
  const { title, note } = wording(memory)
  return (
    <div className={styles.hint}>
      <Picture memory={memory} />
      <div className={styles.text}>
        <span className={styles.label}>{t.teach.remember}</span>
        <span className={styles.title}>{title}</span>
        <span className={styles.note}>
          <Line text={note} />
        </span>
      </div>
    </div>
  )
}

/** Satu halaman penuh sesudah kartu huruf baru: gambarnya besar, lalu ceritanya. */
export function MemoryPicture({ memory }: { memory: Memory }) {
  const { title, note } = wording(memory)
  return (
    <div className={styles.page}>
      <Picture memory={memory} />
      <span className={styles.title}>{title}</span>
      <span className={styles.note}>
        <Line text={note} />
      </span>
    </div>
  )
}
