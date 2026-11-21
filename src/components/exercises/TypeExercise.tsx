import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useKanaInput } from '@/hooks/useKanaInput'
import { Icon, Jp } from '@/components/ui'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import type { TypeQuestion } from '@/domain/content'
import { toKana } from '@/domain/romaji'
import { t } from '@/strings'
import { ListenButton } from './ListenButton'
import { Speech } from './Speech'
import { Utterance } from './Utterance'
import styles from './Exercises.module.css'

interface TypeExerciseProps {
  question: TypeQuestion
  checked: boolean
  correct: boolean | null
  value: string
  onChange: (value: string) => void
  intro?: ReactNode
  fragment?: string
}

function MarkedAnswer({ value, fragment }: { value: string; fragment: string }) {
  const letters = [...value.matchAll(/.[\p{M}\uFF9E\uFF9F]*/gsu)].flatMap(({ 0: raw, index }) =>
    raw
      .normalize('NFKC')
      .replace(/[\s、,]/g, '')
      .split('')
      .map((letter) => ({
        letter,
        start: index,
        end: index + raw.length,
      })),
  )
  const at = letters
    .map(({ letter }) => letter)
    .join('')
    .indexOf(fragment)
  const start = letters[at]?.start
  const end = letters[at + fragment.length - 1]?.end
  return (
    <p className={`${styles.typeInput} ${styles.submittedAnswer}`} lang="ja" data-state="wrong">
      {start === undefined ? (
        value
      ) : (
        <>
          {value.slice(0, start)}
          <mark className={styles.answerFragment}>{value.slice(start, end)}</mark>
          {value.slice(end)}
        </>
      )}
    </p>
  )
}

export function TypeExercise({
  question,
  checked,
  correct,
  value,
  onChange,
  intro,
  fragment,
}: TypeExerciseProps) {
  const { audio } = useAid()
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const katakana = question.script === 'kata'
  const kanaInput = useKanaInput(onChange, katakana)

  useEffect(() => {
    input.current?.focus({ preventScroll: true })
    if (question.audioText && audio) audioService.play(question.audioText)
    return () => audioService.stop()
  }, [question, audio])

  const title = question.instruction
    ? question.instruction
        .split(/([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]+)/u)
        .map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
    : question.audioText
      ? t.questions.L07Listen
      : katakana
        ? t.questions.L07Kata
        : t.questions.L07

  return (
    <>
      {question.speakerLine ? (
        <Utterance title={title} text={question.speakerLine} />
      ) : (
        <h1 className={styles.title}>{title}</h1>
      )}
      {!question.instruction && (
        <Speech>
          {question.audioText && <ListenButton text={question.audioText} />}
          <span className={styles.bubbleText}>{question.prompt.id}</span>
        </Speech>
      )}
      {intro}
      <div className={styles.typeField}>
        {fragment ? (
          <MarkedAnswer value={value} fragment={fragment} />
        ) : (
          <>
            {!question.instruction && (
              <label htmlFor={id} className={styles.typeLabel}>
                {t.questions.yourAnswer}
              </label>
            )}
            <input
              ref={input}
              id={id}
              className={styles.typeInput}
              lang="ja"
              aria-label={question.instruction}
              value={value}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              readOnly={checked}
              data-state={checked ? (correct ? 'correct' : 'wrong') : undefined}
              {...kanaInput}
            />
          </>
        )}
        {!question.instruction && (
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
        )}
      </div>
      {!question.instruction && (
        <div className={styles.note}>
          <Icon name="keyboard" />
          <span>{t.questions.keyboardNote}</span>
        </div>
      )}
    </>
  )
}
