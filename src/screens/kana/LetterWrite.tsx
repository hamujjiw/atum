import { useState } from 'react'
import { StrokeSteps } from '@/components/exercises/StrokeSteps'
import { TraceExercise } from '@/components/exercises/TraceExercise'
import { Button } from '@/components/ui'
import { Switch } from '@/components/app/Segmented'
import { t } from '@/strings'
import styles from './KanaTable.module.css'

interface LetterWriteProps {
  /** Id butir huruf atau kanji yang ditulis. */
  id: string
  letter: string
  /** Arti kanji; kana tidak punya. */
  label?: string
  guided: boolean
  onClose: () => void
  /** Pindah ke huruf berikutnya yang sudah dipelajari, supaya bisa menulis banyak huruf berturut-turut. */
  onNext?: () => void
  /** Hurufnya selesai ditulis, dengan atau tanpa contoh. */
  onWritten: () => void
}

/** Saklar Contoh di pojok lembar menulis: bentuk huruf dan urutannya tampil atau disembunyikan. */
export function ExampleSwitch({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className={styles.writeTop}>
      <span aria-hidden="true">{t.kana.writeExample}</span>
      <Switch checked={on} label={t.kana.writeExample} onChange={onChange} />
    </div>
  )
}

/** Latihan menulis huruf atau kanji dari lembar detailnya, di luar alur belajar dan tanpa mengubah progres. */
export function LetterWrite({
  id,
  letter,
  label,
  guided,
  onClose,
  onNext,
  onWritten,
}: LetterWriteProps) {
  const kana = label === undefined
  const [attempt, setAttempt] = useState(0)
  const [done, setDone] = useState(false)
  const again = () => {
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
        onDone={() => {
          setDone(true)
          onWritten()
        }}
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
            <Button block variant={onNext ? 'secondary' : 'primary'} onClick={again}>
              {t.kana.writeAgain}
            </Button>
          )}
          <Button block variant="secondary" onClick={done ? onClose : again}>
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
