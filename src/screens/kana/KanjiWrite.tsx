import { useState } from 'react'
import { TraceExercise } from '@/components/exercises/TraceExercise'
import { Button } from '@/components/ui'
import type { Item } from '@/domain/content'
import { t } from '@/strings'
import styles from './KanaTable.module.css'

/** Latihan menulis satu kanji dari lembar detailnya, di luar alur belajar dan tanpa mengubah progres. */
export function KanjiWrite({ kanji, onClose }: { kanji: Item; onClose: () => void }) {
  const [guided, setGuided] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [done, setDone] = useState(false)
  const again = (withGuide: boolean) => {
    setGuided(withGuide)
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
        {done && (
          <Button block onClick={() => again(!guided)}>
            {guided ? t.kana.writeFree : t.kana.writeGuided}
          </Button>
        )}
        <Button block variant="secondary" onClick={done ? onClose : () => again(guided)}>
          {done ? t.kana.writeBack : t.kana.writeRestart}
        </Button>
      </div>
    </div>
  )
}
