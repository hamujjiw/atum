import { Fragment } from 'react'
import { Jp } from '@/components/ui'
import type { KanaHint } from '@/domain/content'
import { useAsync } from '@/hooks/useAsync'
import { contentService } from '@/services'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import styles from './MemoryHint.module.css'

const KANA = /([\u3040-\u30ff]+)/

/** Teks petunjuk: *KA* ditebalkan, huruf kana memakai font Jepang. */
function Line({ text }: { text: string }) {
  return text.split('*').map((part, index) => {
    const content = part
      .split(KANA)
      .map((piece, at) => (KANA.test(piece) ? <Jp key={at}>{piece}</Jp> : piece))
    return index % 2 ? <b key={index}>{content}</b> : <Fragment key={index}>{content}</Fragment>
  })
}

function Picture({ hint, paths, ghost }: { hint: KanaHint; paths: string[]; ghost?: string[] }) {
  return (
    <svg viewBox="0 0 109 109" className={styles.picture} aria-hidden="true">
      {hint.art && <g dangerouslySetInnerHTML={{ __html: hint.art }} />}
      {ghost?.map((d) => (
        <path key={d} d={d} className={styles.ghost} />
      ))}
      {paths.map((d) => (
        <path key={d} d={d} className={styles.stroke} />
      ))}
    </svg>
  )
}

const load = async () => {
  const [hints, strokes] = await Promise.all([
    contentService.getKanaHints(),
    contentService.getStrokes('kana'),
  ])
  return { hints, strokes: strokes.strokes }
}

/** Gambar yang mirip bentuk huruf kana dasar. Hanya petunjuk: tidak dibacakan dan tidak diuji. */
export function MemoryHint({ letter }: { letter: string }) {
  const { data } = useAsync(load, [])
  const hint = data?.hints[letter]
  const paths = data?.strokes[letter]
  if (!data || !hint || !paths) return null
  const [title, note] = hint[localeService.locale]
  return (
    <div className={styles.hint}>
      <Picture
        hint={hint}
        paths={paths}
        ghost={hint.ghost ? data.strokes[hint.ghost] : undefined}
      />
      <div className={styles.text}>
        <span className={styles.label}>{t.teach.remember}</span>
        <span className={styles.title}>
          <Line text={title} />
        </span>
        <span className={styles.note}>
          <Line text={note} />
        </span>
      </div>
    </div>
  )
}
