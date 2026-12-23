import { useState } from 'react'
import { StrokeSteps } from '@/components/exercises/StrokeSteps'
import { TraceExercise } from '@/components/exercises/TraceExercise'
import { Button } from '@/components/ui'
import { t } from '@/strings'
import styles from './KanaTable.module.css'

interface LetterWriteProps {
  /** Id butir huruf atau kanji yang ditulis. */
  id: string
  letter: string
  /** Arti kanji; kana tidak punya. */
  label?: string
  guided: boolean
  onGuided: (guided: boolean) => void
  onClose: () => void
  /** Pindah ke huruf berikutnya yang sudah dipelajari, supaya bisa menulis banyak huruf berturut-turut. */
  onNext?: () => void
}

/** Latihan menulis huruf atau kanji dari lembar detailnya, di luar alur belajar dan tanpa mengubah progres. */
export function LetterWrite({
  id,
  letter,
  label,
  guided,
  onGuided,
  onClose,
  onNext,
}: LetterWriteProps) {
  const kana = label === undefined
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
          id: `tulis:${id}:${attempt}`,
          type: 'L08',
          items: [],
          kana: letter,
          guided,
          ...(label ? { label } : {}),
        }}
        onDone={() => setDone(true)}
        example={<StrokeSteps letter={letter} kind={kana ? 'kana' : 'kanji'} />}
      />
      <div className={styles.writeActions}>
        {done && onNext && (
          <Button block onClick={onNext}>
            {kana ? t.kana.writeNextKana : t.kana.writeNext}
          </Button>
        )}
        <div className={onNext ? styles.writePair : styles.writeActions}>
          {done && (
            <Button block variant={onNext ? 'secondary' : 'primary'} onClick={() => again(!guided)}>
              {guided ? t.kana.writeFree : t.kana.writeGuided}
            </Button>
          )}
          <Button block variant="secondary" onClick={done ? onClose : () => again(guided)}>
            {done ? (kana ? t.kana.writeBackKana : t.kana.writeBack) : t.kana.writeRestart}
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
