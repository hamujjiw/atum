import { useOpenedLetterData } from '@/hooks/useMemory'
import { t } from '@/strings'
import styles from './StrokeSteps.module.css'

/** Deretan kotak kecil: tiap kotak menambah satu goresan, jadi urutannya terbaca tanpa gerak. */
export function StrokeSteps({ letter, kind }: { letter: string; kind: 'kana' | 'kanji' }) {
  const data = useOpenedLetterData(kind)
  const paths = data?.strokes[letter]
  if (!paths) return null
  return (
    <div className={styles.wrap}>
      <span className={styles.label}>{t.questions.strokeSteps}</span>
      <ol className={styles.steps}>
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
    </div>
  )
}
