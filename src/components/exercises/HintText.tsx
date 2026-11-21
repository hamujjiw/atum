import {
  use,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { hasKanji, type Gloss } from '@/domain/hints'
import { JP_TOKEN } from '@/domain/layoutScale'
import {
  readingLetters,
  romajiUnits,
  type LetterUnit,
  type WordLetters,
} from '@/domain/readingLetters'
import { LearnedKanji, useAid, useReading, type Reading } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { displayGlossary, kanjiReadings } from '@/services/local/contentService'
import styles from './Hint.module.css'

interface HintTextProps {
  text: string
  newIds?: string[]
  openIds?: string[]
  hints?: boolean
  /** false untuk soal cara baca kanji: bacaan kanji disembunyikan. */
  furigana?: boolean
  /** Ukuran huruf dalam skala --jp-* (16, 18, 20, 22, 28, 40), dari src/domain/layoutScale.ts; kosong: mengikuti pembungkus. */
  size?: number
  /** Kalimat yang terpaksa lebih dari satu baris: dipatah di antara kata dengan baris seimbang. */
  balance?: boolean
  /** Jumlah baris terhitung (src/domain/layoutScale.ts), dibaca tes tata letak. */
  lines?: number
  /** Kartu pola menampilkan bacaan terpisah. */
  reading?: Reading
  className?: string
}

const isMarkOnly = (word: WordLetters) =>
  word.units.length > 0 && word.units.every((unit) => unit.kind === 'mark' || unit.kind === 'space')

const needsFurigana = (unit: LetterUnit, learnedKanji?: ReadonlySet<string> | null) =>
  unit.kind === 'kanji' &&
  (!learnedKanji ||
    [...unit.text].some((char) => hasKanji(char) && char !== '々' && !learnedKanji.has(char)))

/**
 * Satu huruf (atau satu kanji, atau satu tanda baca) beserta bacaannya tepat di atasnya. Kalau bacaan tampil
 * (`ruby`), setiap satuan berbentuk ruby, dengan bacaan kosong (setinggi bacaan lain) untuk kana tanpa furigana dan
 * tanda baca, supaya semua satuan satu baris punya garis dasar dan tinggi yang sama.
 */
function Letter({
  unit,
  reading,
  hideKanji,
  ruby,
}: {
  unit: LetterUnit
  reading: Reading
  hideKanji: boolean
  ruby: boolean
}) {
  if (unit.kind === 'space' || !ruby) return unit.text
  let text = ''
  if (reading.romaji && unit.kind !== 'mark') text = unit.romaji ?? ''
  else if (reading.furigana && !hideKanji && unit.kind === 'kanji') text = unit.kana ?? ''
  return (
    <ruby>
      {unit.text}
      <rt
        lang={reading.romaji ? 'ja-Latn' : undefined}
        className={cx(
          !reading.romaji && styles.furigana,
          !text && styles.rtBlank,
          unit.kind === 'kanji' && hideKanji && styles.rtHidden,
        )}
      >
        {text}
      </rt>
    </ruby>
  )
}

function Letters({
  units,
  reading,
  hideKanji,
  ruby,
  learnedKanji,
}: {
  units: LetterUnit[]
  reading: Reading
  hideKanji: boolean
  ruby: boolean
  learnedKanji?: ReadonlySet<string> | null
}) {
  return units.map((unit, index) => (
    <Letter
      key={index}
      unit={unit}
      reading={reading}
      hideKanji={hideKanji}
      ruby={ruby && (unit.kind !== 'kanji' || needsFurigana(unit, learnedKanji))}
    />
  ))
}

/** Romaji per kata, atau furigana per kanji kalau romaji mati. */
export function ReadingWord({
  text,
  kana,
  romaji,
  rtClassName,
}: {
  text: string
  kana: string
  romaji?: string
  rtClassName?: string
}) {
  const shown = useReading()
  const learnedKanji = use(LearnedKanji)
  const reading: Reading = shown.romaji ? shown : { romaji: false, furigana: true }
  const units = useMemo(() => {
    const dictionary = new Map<string, Gloss>([[text, { romaji: romaji ?? '', meaning: '', kana }]])
    return readingLetters(text, dictionary, kanjiReadings).flatMap((word) =>
      reading.romaji ? romajiUnits(word) : word.units,
    )
  }, [text, kana, romaji, reading.romaji])
  return units.map((unit, index) =>
    needsFurigana(unit, learnedKanji) || (reading.romaji && unit.kind === 'kana') ? (
      <ruby key={index}>
        {unit.text}
        <rt
          lang={reading.romaji ? 'ja-Latn' : undefined}
          className={cx(!reading.romaji && styles.furigana, rtClassName)}
        >
          {reading.romaji ? unit.romaji : unit.kana}
        </rt>
      </ruby>
    ) : (
      <span key={index}>{unit.text}</span>
    ),
  )
}

export function KanjiGlyph({ text, rtClassName }: { text: string; rtClassName?: string }) {
  const learnedKanji = use(LearnedKanji)
  if (learnedKanji?.has(text)) return text
  const kana = kanjiReadings.get(text)?.[0]
  return kana ? (
    <ReadingWord text={text} kana={kana} rtClassName={rtClassName} />
  ) : (
    <HintText text={text} hints={false} />
  )
}

/** Teks Jepang dengan romaji per kata, furigana per kanji, dan arti ketuk. */
export function HintText({
  text,
  newIds = [],
  openIds = [],
  hints: hintsProp = true,
  furigana = true,
  size,
  balance = false,
  lines,
  reading: readingOverride,
  className,
}: HintTextProps) {
  const { taps } = useAid()
  const hints = hintsProp && taps
  const shownReading = useReading()
  const learnedKanji = use(LearnedKanji)
  const reading = learnedKanji ? shownReading : (readingOverride ?? shownReading)
  const words = useMemo(() => readingLetters(text, displayGlossary, kanjiReadings), [text])
  const hasKanjiReading = words.some((word) =>
    word.units.some((unit) => needsFurigana(unit, learnedKanji)),
  )
  const hideKanji = !learnedKanji && !furigana
  const showRuby = reading.romaji || (reading.furigana && !hideKanji && hasKanjiReading)
  const [open, setOpen] = useState<number | null>(() => {
    if (!hints) return null
    const index = words.findIndex((word) => openIds.includes(word.segment.gloss?.id ?? ''))
    return index >= 0 ? index : null
  })
  const root = useRef<HTMLSpanElement>(null)
  const popover = useRef<HTMLSpanElement>(null)
  const [shift, setShift] = useState(0)

  useEffect(() => {
    if (open === null) return
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  useLayoutEffect(() => {
    const rect = popover.current?.getBoundingClientRect()
    if (!rect) return
    const gutter = 12
    if (rect.right > window.innerWidth - gutter) setShift(window.innerWidth - gutter - rect.right)
    else if (rect.left < gutter) setShift(gutter - rect.left)
  }, [open])

  // Kata beserta tanda baca sesudahnya satu kelompok, supaya tanda baca tidak pernah jatuh sendirian di baris baru.
  const groups: { index: number; word: WordLetters; tail: WordLetters[] }[] = []
  words.forEach((word, index) => {
    const last = groups.at(-1)
    const spaces = word.units.filter((unit) => unit.kind === 'space')
    if (isMarkOnly(word) && last) {
      const marks = word.units.filter((unit) => unit.kind !== 'space')
      if (marks.length) last.tail.push({ segment: word.segment, units: marks })
      // Spasi sesudah tanda baca tetap di luar kelompok supaya baris boleh patah di situ.
      if (spaces.length && !showRuby)
        groups.push({ index, word: { segment: word.segment, units: spaces }, tail: [] })
      return
    }
    if (showRuby && spaces.length === word.units.length) return
    groups.push({ index, word, tail: [] })
  })

  const body = (word: WordLetters) => (
    <Letters
      units={reading.romaji && !hideKanji ? romajiUnits(word) : word.units}
      reading={showRuby ? reading : NO_READING}
      hideKanji={hideKanji}
      ruby={showRuby}
      learnedKanji={learnedKanji}
    />
  )

  return (
    <span
      ref={root}
      lang="ja"
      className={cx(
        styles.text,
        showRuby && styles.withRuby,
        size !== undefined && styles.sized,
        balance && styles.balance,
        className,
      )}
      data-lines={lines}
      style={size !== undefined ? { fontSize: `var(${JP_TOKEN[size] ?? '--jp-base'})` } : undefined}
    >
      {groups.map(({ index, word, tail }) => {
        const { gloss } = word.segment
        const marks = tail.map((mark, at) => (
          <Letters key={at} units={mark.units} reading={NO_READING} hideKanji ruby={showRuby} />
        ))
        const spaceOnly = word.units.every((unit) => unit.kind === 'space')
        if (spaceOnly)
          return <span key={index}>{word.units.map((unit) => unit.text).join('')}</span>
        if (!gloss || !hints) {
          return (
            <span key={index} className={cx(styles.group, showRuby && styles.spaced)} data-word>
              <span className={styles.inner}>{body(word)}</span>
              {marks}
            </span>
          )
        }
        const isOpen = open === index
        const isNew = gloss.id !== undefined && newIds.includes(gloss.id)
        return (
          <span key={index} className={cx(styles.group, styles.spaced)} data-word>
            <button
              type="button"
              className={cx(styles.word, styles.inner, isNew && styles.wordNew)}
              aria-expanded={isOpen}
              onClick={() => {
                setShift(0)
                setOpen(isOpen ? null : index)
              }}
            >
              {body(word)}
              {isOpen && (
                <span
                  ref={popover}
                  role="tooltip"
                  lang="id"
                  className={styles.popover}
                  style={{ '--shift': `${shift}px` } as CSSProperties}
                >
                  {gloss.meaning}
                  {/* Cara baca hanya untuk kata berkanji yang sedang tampil tanpa bacaan. */}
                  {gloss.kana &&
                    !showRuby &&
                    !learnedKanji &&
                    word.units.some((unit) => unit.kind === 'kanji') && (
                      <span className={styles.reading} lang="ja">
                        {gloss.kana}
                      </span>
                    )}
                </span>
              )}
            </button>
            {marks}
          </span>
        )
      })}
    </span>
  )
}

const NO_READING: Reading = { romaji: false, furigana: false }
