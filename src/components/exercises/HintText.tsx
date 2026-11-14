import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import type { Gloss } from '@/domain/hints'
import { readingLetters, type LetterUnit, type WordLetters } from '@/domain/readingLetters'
import { useFitText } from '@/hooks/useFitText'
import { useAid, useReading, type Reading } from '@/hooks/useReadingAid'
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
  /** Teks di kartu, ubin, atau pilihan: ukuran turun dalam skala --jp-* sampai --jp-xs kalau ada kata yang tidak muat. */
  fit?: boolean
  className?: string
}

const isMarkOnly = (word: WordLetters) =>
  word.units.length > 0 && word.units.every((unit) => unit.kind === 'mark' || unit.kind === 'space')

/** Satu huruf (atau satu kanji) beserta bacaannya tepat di atasnya. */
function Letter({
  unit,
  reading,
  hideKanji,
}: {
  unit: LetterUnit
  reading: Reading
  hideKanji: boolean
}) {
  if (unit.kind === 'mark' || unit.kind === 'space') return unit.text
  if (unit.kind === 'kanji') {
    if (reading.romaji)
      return (
        <ruby>
          {unit.text}
          <rt lang="ja-Latn" className={cx(hideKanji && styles.rtHidden)}>
            {unit.romaji}
          </rt>
        </ruby>
      )
    if (reading.furigana && !hideKanji && unit.kana)
      return (
        <ruby>
          {unit.text}
          <rt className={styles.furigana}>{unit.kana}</rt>
        </ruby>
      )
    return unit.text
  }
  if (!reading.romaji) return unit.text
  return (
    <ruby>
      {unit.text}
      <rt lang="ja-Latn">{unit.romaji}</rt>
    </ruby>
  )
}

function Letters({
  units,
  reading,
  hideKanji,
}: {
  units: LetterUnit[]
  reading: Reading
  hideKanji: boolean
}) {
  return units.map((unit, index) => (
    <Letter key={index} unit={unit} reading={reading} hideKanji={hideKanji} />
  ))
}

/** Kata berkanji di papan Kata, Huruf, dan kartu belajar: romaji per huruf, atau furigana per kanji kalau romaji mati. */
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
  const reading: Reading = shown.romaji ? shown : { romaji: false, furigana: true }
  const units = useMemo(() => {
    const dictionary = new Map<string, Gloss>([[text, { romaji: romaji ?? '', meaning: '', kana }]])
    return readingLetters(text, dictionary, kanjiReadings).flatMap((word) => word.units)
  }, [text, kana, romaji])
  return units.map((unit, index) =>
    unit.kind === 'kanji' || (reading.romaji && unit.kind === 'kana') ? (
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

/** Teks Jepang dengan bacaan per huruf (romaji atau furigana) dan kata yang bisa diketuk untuk melihat arti. */
export function HintText({
  text,
  newIds = [],
  openIds = [],
  hints: hintsProp = true,
  furigana = true,
  fit = false,
  className,
}: HintTextProps) {
  const { taps } = useAid()
  const hints = hintsProp && taps
  const reading = useReading()
  const words = useMemo(() => readingLetters(text, displayGlossary, kanjiReadings), [text])
  const hasKanjiReading = words.some((word) => word.units.some((unit) => unit.kind === 'kanji'))
  const showRuby = reading.romaji || (reading.furigana && furigana && hasKanjiReading)
  const hideKanji = !furigana
  const [open, setOpen] = useState<number | null>(() => {
    if (!hints) return null
    const index = words.findIndex((word) => openIds.includes(word.segment.gloss?.id ?? ''))
    return index >= 0 ? index : null
  })
  const root = useRef<HTMLSpanElement>(null)
  const popover = useRef<HTMLSpanElement>(null)
  const [shift, setShift] = useState(0)
  useFitText(root, fit, `${text}|${reading.romaji}|${reading.furigana}`)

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
    <Letters units={word.units} reading={showRuby ? reading : NO_READING} hideKanji={hideKanji} />
  )

  return (
    <span
      ref={root}
      lang="ja"
      className={cx(styles.text, showRuby && styles.withRuby, fit && styles.fit, className)}
    >
      {groups.map(({ index, word, tail }) => {
        const { gloss } = word.segment
        const marks = tail.map((mark, at) => (
          <Letters key={at} units={mark.units} reading={NO_READING} hideKanji />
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
                  {gloss.kana && !showRuby && word.units.some((unit) => unit.kind === 'kanji') && (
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
