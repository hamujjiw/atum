import { Cat } from '@/components/ui'
import type { LetterSender } from '@/domain/letters'
import { cityPaper } from './cityPaper'
import styles from './Letter.module.css'

/** Kaki kertas: pemandangan kota pengirim dan kucing yang menulis suratnya. */
export function LetterScene({ place, sender }: { place: string; sender: LetterSender }) {
  return (
    <div className={styles.scene} aria-hidden="true">
      <svg
        className={styles.sceneArt}
        viewBox="0 0 480 180"
        focusable="false"
        dangerouslySetInnerHTML={{ __html: cityPaper(place).scene }}
      />
      <span className={styles.sceneCat}>
        <Cat mascot={sender === 'bersama' ? 'atum' : sender} size={120} label="" />
      </span>
    </div>
  )
}
