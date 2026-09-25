import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Icon } from '@/components/ui'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import type { CatStage } from '@/domain/catGrowth'
import type { TypeQuestion } from '@/domain/content'
import { toKana } from '@/domain/romaji'
import { t } from '@/strings/id'
import { ListenButton } from './ListenButton'
import { Speech } from './Speech'
import styles from './Exercises.module.css'

interface TypeExerciseProps {
  question: TypeQuestion
  checked: boolean
  correct: boolean | null
  value: string
  onChange: (value: string) => void
  stage: CatStage
  intro?: ReactNode
}

export function TypeExercise({
  question,
  checked,
  correct,
  value,
  onChange,
  stage,
  intro,
}: TypeExerciseProps) {
  const { audio } = useAid()
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [composing, setComposing] = useState(false)
  const katakana = question.script === 'kata'

  useEffect(() => {
    input.current?.focus({ preventScroll: true })
    if (question.audioText && audio) audioService.play(question.audioText)
    return () => audioService.stop()
  }, [question, audio])

  const convert = (text: string) => toKana(text, { katakana })

  return (
    <>
      <h1 className={styles.title}>
        {question.audioText
          ? t.questions.L07Listen
          : katakana
            ? t.questions.L07Kata
            : t.questions.L07}
      </h1>
      <Speech stage={stage}>
        {question.audioText && <ListenButton text={question.audioText} />}
        <span className={styles.bubbleText}>{question.prompt.id}</span>
      </Speech>
      {intro}
      <div className={styles.typeField}>
        <label htmlFor={id} className={styles.typeLabel}>
          {t.questions.yourAnswer}
        </label>
        <input
          ref={input}
          id={id}
          className={styles.typeInput}
          lang="ja"
          value={value}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="done"
          readOnly={checked}
          data-state={checked ? (correct ? 'correct' : 'wrong') : undefined}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={(event) => {
            setComposing(false)
            onChange(convert(event.currentTarget.value))
          }}
          onChange={(event) =>
            onChange(composing ? event.target.value : convert(event.target.value))
          }
        />
        <div className={styles.chipRow}>
          {question.prompt.hint && (
            <span className={styles.chip}>
              {question.prompt.hint} <span aria-hidden="true">→</span>{' '}
              <span lang="ja">{toKana(question.prompt.hint, { final: true, katakana })}</span>
            </span>
          )}
          <span className={styles.muted}>
            {katakana ? t.questions.typeHintKata : t.questions.typeHint}
          </span>
        </div>
      </div>
      <div className={styles.note}>
        <Icon name="keyboard" />
        <span>{t.questions.keyboardNote}</span>
      </div>
    </>
  )
}
