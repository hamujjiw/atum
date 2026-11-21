import { useEffect, useId, useRef, type ReactNode } from 'react'
import { useKanaInput } from '@/hooks/useKanaInput'
import { Icon, Jp } from '@/components/ui'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { displayGlossary } from '@/services/local/contentService'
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
  annotateSubmitted?: boolean
}

const pronounReadings: Record<string, string> = {
  私: 'わたし',
  僕: 'ぼく',
  俺: 'おれ',
  貴方: 'あなた',
  貴女: 'あなた',
  貴男: 'あなた',
  君: 'きみ',
  前: 'まえ',
}

function SubmittedText({ value }: { value: string }) {
  return value.split(/([\p{Script=Han}々]+(?:[ \t]+[\p{Script=Han}々]+)*)/u).map((part, index) => {
    if (index % 2 === 0) return part
    const compact = part.replace(/\s/g, '')
    const kana = pronounReadings[compact] ?? displayGlossary.get(compact)?.kana
    if (kana)
      return (
        <ruby key={index}>
          {part}
          <rt>{kana}</rt>
        </ruby>
      )
    return [...part].map((char, at) => {
      const reading = pronounReadings[char] ?? displayGlossary.get(char)?.kana
      return reading ? (
        <ruby key={at}>
          {char}
          <rt>{reading}</rt>
        </ruby>
      ) : (
        char
      )
    })
  })
}

function MarkedAnswer({
  value,
  fragment,
  correct,
  annotate,
}: {
  value: string
  fragment?: string
  correct: boolean | null
  annotate: boolean
}) {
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
  const at = fragment
    ? letters
        .map(({ letter }) => letter)
        .join('')
        .indexOf(fragment)
    : -1
  const start = letters[at]?.start
  const end = fragment ? letters[at + fragment.length - 1]?.end : undefined
  const render = (text: string) => (annotate ? <SubmittedText value={text} /> : text)
  return (
    <p
      className={`${styles.typeInput} ${styles.submittedAnswer}`}
      lang="ja"
      data-state={correct ? 'correct' : 'wrong'}
    >
      {start === undefined ? (
        render(value)
      ) : (
        <>
          {render(value.slice(0, start))}
          <mark className={styles.answerFragment}>{render(value.slice(start, end))}</mark>
          {render(value.slice(end))}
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
  annotateSubmitted = false,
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
        {fragment || (checked && annotateSubmitted && /[\p{Script=Han}々]/u.test(value)) ? (
          <MarkedAnswer
            value={value}
            fragment={fragment}
            correct={correct}
            annotate={annotateSubmitted}
          />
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
