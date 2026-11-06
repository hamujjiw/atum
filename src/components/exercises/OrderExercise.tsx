import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import type { CatStage } from '@/domain/catGrowth'
import { isTranslateOrder, type OrderQuestion } from '@/domain/content'
import { shuffle } from '@/domain/shuffle'
import { useAid } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService } from '@/services'
import { t } from '@/strings'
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

  // Ubin terbang (FLIP): posisi semua ubin dicatat sebelum berpindah, lalu setiap ubin yang tempatnya
  // berubah digerakkan dari posisi lama ke posisi barunya dan mendarat dengan pantulan kecil.
  const tiles = useRef(new Map<string, HTMLButtonElement>())
  const before = useRef<Map<string, DOMRect> | null>(null)
  const lastPicked = useRef(picked)

  useLayoutEffect(() => {
    const rects = before.current
    const was = lastPicked.current
    before.current = null
    lastPicked.current = picked
    if (!rects || reducedMotion()) return
    for (const [key, element] of tiles.current) {
      const index = Number(key.slice(2))
      const from = key.startsWith('a')
        ? rects.get(was.includes(index) ? key : `b-${index}`)
        : was.includes(index) && !picked.includes(index)
          ? rects.get(`a-${index}`)
          : undefined
      if (!from) continue
      const to = element.getBoundingClientRect()
      const dx = from.left - to.left
      const dy = from.top - to.top
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      element.style.zIndex = '2'
      element.animate(
        [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
        { duration: 380, easing: 'cubic-bezier(0.3, 1.3, 0.5, 1)' },
      ).onfinish = () => {
        element.style.zIndex = ''
      }
    }
  }, [picked])

  const tileRef = (key: string) => (element: HTMLButtonElement | null) => {
    if (element) tiles.current.set(key, element)
    else tiles.current.delete(key)
  }

  const update = (next: number[]) => {
    before.current = new Map(
      [...tiles.current].map(([key, element]) => [key, element.getBoundingClientRect()]),
    )
    onChange(
      next,
      next.map((index) => bank[index] ?? ''),
    )
  }

  const label = (token: string) =>
    translating || question.kana ? (
      token
    ) : (
      <HintText text={token} hints={false} className={styles.rubyBox} />
    )

  return (
    <>
      <h1 className={styles.title}>
        {question.kana
          ? question.items.every((id) => id.startsWith('kanji:') || id.startsWith('kanjiword:'))
            ? t.questions.kanjiBuild
            : t.questions.L06Kana
          : t.questions.L06}
      </h1>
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
            ref={tileRef(`a-${index}`)}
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
              ref={tileRef(`b-${index}`)}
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
