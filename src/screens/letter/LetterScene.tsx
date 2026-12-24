import { Cat } from '@/components/ui'
import { letterWriters, type LetterScript } from '@/domain/letters'
import { sceneUrl } from './cityPaper'
import styles from './Letter.module.css'

/** Kaki kertas: pemandangan kota pengirim dan kucing yang menulis suratnya. */
export function LetterScene({ letter }: { letter: LetterScript }) {
  const writers = letterWriters(letter)
  return (
    <div className={styles.scene} aria-hidden="true">
      <img className={styles.sceneArt} src={sceneUrl(letter.place)} alt="" />
      <span className={styles.sceneCats} data-count={writers.length}>
        {writers.map((writer) => (
          <Cat key={writer} mascot={writer} size={writers.length > 2 ? 84 : 116} label="" />
        ))}
      </span>
    </div>
  )
}
