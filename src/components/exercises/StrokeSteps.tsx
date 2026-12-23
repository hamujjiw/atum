import { useOpenedLetterData } from '@/hooks/useMemory'
import { t } from '@/strings'
import styles from './StrokeSteps.module.css'

/** Deretan kotak kecil: tiap kotak menambah satu goresan, jadi urutannya terbaca tanpa gerak. */
export function StrokeSteps({ letter, kind }: { letter: string; kind: 'kana' | 'kanji' }) {
  const data = useOpenedLetterData(kind)
  const paths = data?.strokes[letter]
  if (!paths) return null
  return (
    <ol
      className={styles.steps}
      data-many={paths.length > 18 ? 'extra' : paths.length > 8 || undefined}
      aria-label={t.questions.strokeSteps}
    >
      {paths.map((_, step) => (
        <li key={step} aria-label={t.questions.traceStroke(step + 1, paths.length)}>
          <svg viewBox={data?.viewBox} aria-hidden="true">
            {paths.slice(0, step + 1).map((d, index) => (
              <path key={index} d={d} className={index === step ? styles.now : styles.before} />
            ))}
          </svg>
        </li>
      ))}
    </ol>
  )
}
