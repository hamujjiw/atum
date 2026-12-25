import { useEffect, useState } from 'react'
import { HintText } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import type { PatternNoteRef } from '@/domain/content'
import { patternNote, type PatternNoteContent } from '@/domain/patternNote'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { PatternBody } from './PatternBody'
import styles from './PatternNote.module.css'

/** Catatan ringkas satu pola di soal tulis: kegunaan, rumus, dan satu contoh yang bukan jawaban soalnya. */
export function PatternNote({ note }: { note: PatternNoteRef }) {
  const locale = localeService.locale
  const [content, setContent] = useState<PatternNoteContent | null>(null)

  useEffect(() => {
    let alive = true
    void patternNote(note).then((result) => {
      if (alive) setContent(result)
    })
    return () => {
      alive = false
    }
  }, [note])

  if (!content) return null
  const { use, body, example } = content
  return (
    <div className={styles.note}>
      <p className={styles.use}>{use[locale]}</p>
      <PatternBody body={body[locale]} />
      {example && (
        <div className={styles.example}>
          <ListenButton text={example.jp} label={t.review.listenTo(example.jp)} />
          <span className={styles.exampleText}>
            <HintText text={example.jp} hints={false} className={styles.jp} />
            <span className={styles.meaning}>{example.meaning[locale]}</span>
          </span>
        </div>
      )}
    </div>
  )
}
