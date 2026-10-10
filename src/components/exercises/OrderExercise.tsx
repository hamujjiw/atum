import { useEffect, useMemo, type CSSProperties, type ReactNode } from 'react'
import type { CatStage } from '@/domain/catGrowth'
import { isTranslateOrder, type OrderQuestion } from '@/domain/content'
import { shuffle } from '@/domain/shuffle'
import { useAid } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { t } from '@/strings/id'
import { HintText } from './HintText'
import { ListenButton } from './ListenButton'
import { Speech } from './Speech'
import styles from './Exercises.module.css'

interface OrderExerciseProps {
  question: OrderQuestion
  checked: boolean
  /** Jawaban sudah diperiksa dan benar: ubin memantul bergelombang lalu berubah hijau. */
  correct?: boolean
  picked: number[]
  onChange: (picked: number[], words: string[]) => void
  stage: CatStage
  autoAudio: boolean
  newIds?: string[]
  openIds?: string[]
  intro?: ReactNode
}

export function OrderExercise({
  question,
  checked,
  correct = false,
  picked,
  onChange,
  stage,
  autoAudio,
  newIds = [],
  openIds = [],
  intro,
}: OrderExerciseProps) {
  const bank = useMemo(() => {
    const tiles = [...question.tokens, ...(question.distractors ?? [])]
    return isTranslateOrder(question)
      ? tiles.sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }))
      : shuffle(tiles)
  }, [question])
  const { audio } = useAid()
  const { prompt } = question
  const translating = isTranslateOrder(question)
  const sentence = 'jp' in prompt ? (prompt.audioText ?? prompt.jp) : null

  useEffect(() => {
    if (sentence && autoAudio && audio) audioService.play(sentence)
    return () => audioService.stop()
  }, [sentence, autoAudio, audio])

  const update = (next: number[]) =>
    onChange(
      next,
      next.map((index) => bank[index] ?? ''),
    )

  const label = (token: string) =>
    translating || question.kana ? token : <HintText text={token} hints={false} />

  return (
    <>
      <h1 className={styles.title}>{question.kana ? t.questions.L06Kana : t.questions.L06}</h1>
      <Speech stage={stage}>
        {'jp' in prompt ? (
          <>
            <ListenButton text={prompt.audioText ?? prompt.jp} />
            <span className={styles.bubbleStack}>
              <HintText
                text={prompt.jp}
                newIds={newIds}
                openIds={openIds}
                className={styles.bubbleJp}
              />
            </span>
          </>
        ) : (
          <span className={styles.bubbleText}>{prompt.id}</span>
        )}
      </Speech>
      {intro}
      <div className={styles.answerArea} aria-label={t.questions.answerArea} role="group">
        {picked.map((index, order) => (
          <button
            key={index}
            type="button"
            lang={translating ? undefined : 'ja'}
            className={cx(
              styles.token,
              translating && styles.tokenWord,
              correct && styles.tokenRight,
              correct && styles.win,
            )}
            style={correct ? ({ '--i': order } as CSSProperties) : undefined}
            disabled={checked}
            onClick={() => update(picked.filter((value) => value !== index))}
          >
            {label(bank[index] ?? '')}
          </button>
        ))}
      </div>
      <div className={styles.bank} role="group" aria-label={t.questions.wordBank}>
        {bank.map((token, index) => {
          const used = picked.includes(index)
          return (
            <button
              key={index}
              type="button"
              lang={translating ? undefined : 'ja'}
              className={cx(
                styles.token,
                translating && styles.tokenWord,
                used && styles.tokenEmpty,
              )}
              disabled={checked || used}
              aria-hidden={used || undefined}
              tabIndex={used ? -1 : undefined}
              onClick={() => {
                if (!translating && !question.kana && audio) audioService.play(token)
                update([...picked, index])
              }}
            >
              {label(token)}
            </button>
          )
        })}
      </div>
    </>
  )
}
