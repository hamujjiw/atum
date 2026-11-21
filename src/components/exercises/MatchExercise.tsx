import { useEffect, useMemo, useState } from 'react'
import type { MatchQuestion } from '@/domain/content'
import { kanaTexts } from '@/services/local/contentService'
import { cx } from '@/lib/cx'
import { shuffle } from '@/domain/shuffle'
import { useChoiceSizes } from '@/hooks/useLayoutScale'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { t } from '@/strings'
import { HintText } from './HintText'
import styles from './Exercises.module.css'

interface MatchExerciseProps {
  question: MatchQuestion
  showHint?: boolean
  onDone: (hadMistake: boolean, itemResults: boolean[]) => void
}

type Side = 'left' | 'right'

export function MatchExercise({ question, showHint = true, onDone }: MatchExerciseProps) {
  const { audio } = useAid()
  const left = useMemo(
    () => shuffle(question.pairs.map((pair, index) => ({ text: pair[0], index }))),
    [question],
  )
  const right = useMemo(
    () => shuffle(question.pairs.map((pair, index) => ({ text: pair[1], index }))),
    [question],
  )
  // Ukuran tiap kartu Jepang dari panjang tekstnya sendiri; kartu tetap sama besar (Pedoman bagian 4).
  const sizeOf = useChoiceSizes(
    'card',
    question.pairs.map((pair) => pair[0]).filter((text) => !kanaTexts.has(text)),
  )
  const [selected, setSelected] = useState<{ side: Side; index: number } | null>(null)
  const [matched, setMatched] = useState<number[]>([])
  const [wrong, setWrong] = useState<{ left: number; right: number } | null>(null)
  const [mistake, setMistake] = useState(false)
  const [firstAnswers, setFirstAnswers] = useState<Record<number, boolean>>({})
  const [fresh, setFresh] = useState<number | null>(null)
  // Pasangan kanji di tab Huruf: cara baca harus diingat, jadi tanpa furigana.
  const kanjiDrill =
    question.items.length > 0 &&
    question.items.every((id) => id.startsWith('kanji:') || id.startsWith('kanjiword:'))

  useEffect(() => {
    if (!wrong) return
    const timer = window.setTimeout(() => setWrong(null), 450)
    return () => window.clearTimeout(timer)
  }, [wrong])

  useEffect(() => {
    if (fresh === null) return
    const timer = window.setTimeout(() => setFresh(null), 700)
    return () => window.clearTimeout(timer)
  }, [fresh])

  useEffect(() => {
    if (matched.length === question.pairs.length) {
      onDone(
        mistake,
        question.pairs.map((_, index) => firstAnswers[index] ?? false),
      )
    }
  }, [matched, question.pairs, mistake, onDone, firstAnswers])

  // Pasangan huruf: bunyinya sama dengan romaji di kanan, jadi huruf baru dibacakan setelah cocok.
  const letters = question.items.every((id) => id.startsWith('kana:'))
  const speaks = audio && !letters

  const pick = (side: Side, index: number, text: string) => {
    if (matched.includes(index) && selected?.index !== index) {
      if (side === 'left' && speaks) audioService.play(text)
      if (side === 'left' && audio && letters) audioService.play(text, { speaker: 'kana' })
      return
    }
    if (side === 'left' && speaks) audioService.play(text)
    if (!selected || selected.side === side) {
      setSelected({ side, index })
      return
    }
    const leftIndex = side === 'left' ? index : selected.index
    const rightIndex = side === 'right' ? index : selected.index
    setSelected(null)
    setFirstAnswers((answers) =>
      leftIndex in answers
        ? answers
        : {
            ...answers,
            [leftIndex]: leftIndex === rightIndex,
          },
    )
    if (leftIndex === rightIndex) {
      setMatched((list) => [...list, leftIndex])
      setFresh(leftIndex)
      audioService.cue('correct')
    } else {
      setMistake(true)
      setWrong({ left: leftIndex, right: rightIndex })
      audioService.cue('wrong')
    }
  }

  const tile = (side: Side, entry: { text: string; index: number }) => {
    const done = matched.includes(entry.index)
    const isWrong = wrong && (side === 'left' ? wrong.left : wrong.right) === entry.index
    const isSelected = selected?.side === side && selected.index === entry.index
    return (
      <button
        key={`${side}-${entry.index}`}
        type="button"
        lang={side === 'left' ? 'ja' : undefined}
        className={cx(
          styles.matchTile,
          isSelected && styles.matchSelected,
          isWrong && styles.matchWrong,
          done && styles.matchDone,
          fresh === entry.index && styles.matchFresh,
        )}
        aria-pressed={isSelected}
        disabled={done}
        onClick={() => pick(side, entry.index, entry.text)}
      >
        {side === 'left' && !kanaTexts.has(entry.text) ? (
          <HintText
            text={entry.text}
            hints={false}
            furigana={!kanjiDrill}
            size={sizeOf(entry.text)}
            className={styles.rubyBox}
          />
        ) : (
          entry.text
        )}
      </button>
    )
  }

  return (
    <>
      <div className={styles.headText}>
        <h1 className={styles.title}>{t.questions.L05}</h1>
        {showHint && <p className={styles.muted}>{t.questions.L05Hint}</p>}
      </div>
      <div className={styles.matchGrid}>
        {left.flatMap((entry, row) => {
          const pair = right[row]
          return pair ? [tile('left', entry), tile('right', pair)] : [tile('left', entry)]
        })}
      </div>
      <div
        className={styles.pairs}
        role="status"
        aria-label={t.questions.pairsDone(matched.length, question.pairs.length)}
      >
        {question.pairs.map((_, index) => (
          <span key={index} className={cx(index < matched.length && styles.pairOn)} />
        ))}
      </div>
    </>
  )
}
