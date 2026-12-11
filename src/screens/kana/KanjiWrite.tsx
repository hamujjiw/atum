import { useState } from 'react'
import { TraceExercise } from '@/components/exercises/TraceExercise'
import { Button } from '@/components/ui'
import type { Item } from '@/domain/content'
import { t } from '@/strings'
import styles from './KanaTable.module.css'

interface KanjiWriteProps {
  kanji: Item
  guided: boolean
  onGuided: (guided: boolean) => void
  onClose: () => void
  /** Pindah ke kanji berikutnya yang sudah dipelajari, supaya bisa menulis banyak kanji berturut-turut. */
  onNext?: () => void
}

/** Latihan menulis kanji dari lembar detailnya, di luar alur belajar dan tanpa mengubah progres. */
export function KanjiWrite({ kanji, guided, onGuided, onClose, onNext }: KanjiWriteProps) {
  const [attempt, setAttempt] = useState(0)
  const [done, setDone] = useState(false)
  const again = (withGuide: boolean) => {
    onGuided(withGuide)
    setDone(false)
    setAttempt((value) => value + 1)
  }
  return (
    <div className={styles.write}>
      <TraceExercise
        key={attempt}
        question={{
          id: `tulis:${kanji.id}:${attempt}`,
          type: 'L08',
          items: [],
          kana: kanji.jp,
          guided,
          label: kanji.meaning,
        }}
        onDone={() => setDone(true)}
      />
      <div className={styles.writeActions}>
        {done && onNext && (
          <Button block onClick={onNext}>
            {t.kana.writeNext}
          </Button>
        )}
        <div className={onNext ? styles.writePair : styles.writeActions}>
          {done && (
            <Button block variant={onNext ? 'secondary' : 'primary'} onClick={() => again(!guided)}>
              {guided ? t.kana.writeFree : t.kana.writeGuided}
            </Button>
          )}
          <Button block variant="secondary" onClick={done ? onClose : () => again(guided)}>
            {done ? t.kana.writeBack : t.kana.writeRestart}
          </Button>
          {!done && onNext && (
            <Button block variant="secondary" onClick={onNext}>
              {t.kana.writeSkip}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
