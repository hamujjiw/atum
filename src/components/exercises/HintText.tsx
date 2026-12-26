import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { WordRuby } from '@/components/ui/KanjiRuby'
import { furiganaParts, hasKanji, type Gloss } from '@/domain/hints'
import { wordSound } from '@/domain/itemSound'
import { JP_TOKEN } from '@/domain/layoutScale'
import {
  readingLetters,
  romajiUnits,
  type LetterUnit,
  type WordLetters,
} from '@/domain/readingLetters'
import {
  unreadKanjiParts,
  useAid,
  useKanjiLearned,
  useReading,
  type Reading,
} from '@/hooks/useReadingAid'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { displayGlossary, kanjiReadings, loneKanjiReading } from '@/services/local/contentService'
import styles from './Hint.module.css'
import { cssRect, viewportWidth } from '@/lib/zoom'

interface HintTextProps {
  text: string
  /** Bacaan kata dalam konteks ini; null untuk teks yang sengaja tampil tanpa bacaan. */
  kana?: string | null
  newIds?: string[]
  openIds?: string[]
  hints?: boolean
  /** Ukuran huruf dalam skala --jp-* (16, 18, 20, 22, 28, 40), dari src/domain/layoutScale.ts; kosong: mengikuti pembungkus. */
  size?: number
  /** Kalimat yang terpaksa lebih dari satu baris: dipatah di antara kata dengan baris seimbang. */
  balance?: boolean
  /** Jumlah baris terhitung (src/domain/layoutScale.ts), dibaca tes tata letak. */
  lines?: number
  /** Kartu pola menampilkan bacaan terpisah. */
  reading?: Reading
  /** Kamus pembaca teks ini kalau bukan kamus tampilan: potongan kalimat soal yang memotong kata berkanji (fillReading.ts). */
  dictionary?: ReadonlyMap<string, Gloss>
  /** Letak huruf yang berbeda dari jawaban pengguna; katanya ditandai di lembar jawaban salah. */
  marked?: ReadonlySet<number>
  className?: string
}

const isMarkOnly = (word: WordLetters) =>
  word.units.length > 0 && word.units.every((unit) => unit.kind === 'mark' || unit.kind === 'space')

/**
 * Satu huruf (atau satu kanji, atau satu tanda baca) beserta bacaannya tepat di atasnya. Kalau bacaan tampil
 * (`ruby`), setiap satuan berbentuk ruby, dengan bacaan kosong (setinggi bacaan lain) untuk kana tanpa furigana dan
 * tanda baca, supaya semua satuan satu baris punya garis dasar dan tinggi yang sama.
 */
function Letter({ unit, reading, ruby }: { unit: LetterUnit; reading: Reading; ruby: boolean }) {
  if (unit.kind === 'space' || !ruby) return unit.text
  let text = ''
  const latin = unit.kind === 'kana' && reading.romaji
  if (unit.kind === 'kanji') text = unit.kana ?? ''
  else if (latin) text = unit.romaji ?? ''
  return (
    <ruby>
      {unit.text}
      <rt
        lang={latin ? 'ja-Latn' : undefined}
        className={cx(!latin && styles.furigana, !text && styles.rtBlank)}
      >
        {text}
      </rt>
    </ruby>
  )
}

function Letters({
  units,
  reading,
  ruby,
}: {
  units: LetterUnit[]
  reading: Reading
  ruby: boolean
}) {
  if (!ruby) return units.map((unit) => unit.text).join('')
  return units.map((unit, index) => (
    <Letter key={index} unit={unit} reading={reading} ruby={ruby} />
  ))
}

const displayedUnits = (word: WordLetters, romaji: boolean) =>
  romaji && !word.units.some((unit) => unit.kind === 'kanji') ? romajiUnits(word) : word.units

function contextualWords(
  text: string,
  kana: string | null | undefined,
  dictionary: ReadonlyMap<string, Gloss>,
): WordLetters[] {
  const gloss = displayGlossary.get(text)
  if (kana !== undefined && gloss?.meaning) {
    const single = new Map([[text, { ...gloss, kana: kana ?? undefined }]])
    return readingLetters(text, single, kanjiReadings)
  }
  const words = readingLetters(text, dictionary, kanjiReadings)
  if (!kana) return words

  let partEnd = 0
  const parts = furiganaParts(text, kana).map((part) => {
    const start = partEnd
    partEnd += part.text.length
    return { ...part, start, end: partEnd }
  })
  let wordEnd = 0
  return words.map((word) => {
    const start = wordEnd
    const { text, gloss } = word.segment
    wordEnd += text.length
    if (!gloss || !hasKanji(text)) return word
    const overlaps = parts.filter((part) => part.start < wordEnd && part.end > start)
    const missing = overlaps.some(
      (part) => part.reading && (part.start < start || part.end > wordEnd),
    )
    const reading = missing
      ? gloss.kana
      : overlaps
          .map(
            (part) =>
              part.reading ??
              part.text.slice(Math.max(0, start - part.start), wordEnd - part.start),
          )
          .join('')
    return { ...word, segment: { text, gloss: { ...gloss, kana: reading } } }
  })
}

/** Furigana di atas kanji dan romaji opsional di atas kana. */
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
  const { romaji: latin } = useReading()
  const units = useMemo(() => {
    const dictionary = new Map<string, Gloss>([[text, { romaji: romaji ?? '', meaning: '', kana }]])
    return readingLetters(text, dictionary, kanjiReadings).flatMap((word) =>
      displayedUnits(word, latin),
    )
  }, [text, kana, romaji, latin])
  if (!latin || hasKanji(text))
    return (
      <WordRuby
        segment={{ text, gloss: { kana, romaji: '', meaning: '' } }}
        rtClassName={rtClassName}
      />
    )
  return units.map((unit, index) =>
    unit.kind === 'kanji' || unit.kind === 'kana' ? (
      <ruby key={index}>
        {unit.text}
        <rt
          lang={unit.kind === 'kana' ? 'ja-Latn' : undefined}
          className={cx(unit.kind === 'kanji' && styles.furigana, rtClassName)}
        >
          {unit.kind === 'kanji' ? unit.kana : unit.romaji}
        </rt>
      </ruby>
    ) : (
      <span key={index}>{unit.text}</span>
    ),
  )
}

/** Nomor kata yang memuat huruf bertanda. */
function markedWords(words: readonly WordLetters[], marked?: ReadonlySet<number>): Set<number> {
  const found = new Set<number>()
  let at = 0
  words.forEach((word, index) => {
    const end = at + word.segment.text.length
    for (; at < end; at += 1) if (marked?.has(at)) found.add(index)
  })
  return found
}

/** Teks Jepang dengan romaji per kata, furigana per kanji, dan arti ketuk. */
export function HintText({
  text,
  kana,
  newIds = [],
  openIds = [],
  hints: hintsProp = true,
  size,
  balance = false,
  lines,
  reading: readingOverride,
  dictionary = displayGlossary,
  marked,
  className,
}: HintTextProps) {
  const { taps, audio: aidAudio } = useAid()
  const { user } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  const hints = hintsProp && taps
  const shownReading = useReading()
  const reading = readingOverride ?? shownReading
  const isKanjiLearned = useKanjiLearned()
  const words = useMemo(
    () => contextualWords(text, kana === undefined ? loneKanjiReading(text) : kana, dictionary),
    [text, kana, dictionary],
  )
  // Soal cara baca kanji mematikan furigana (`reading.furigana`), supaya bacaannya tidak bocor.
  const hasKanjiReading =
    reading.furigana &&
    words.some(({ segment }) =>
      unreadKanjiParts(segment, isKanjiLearned).some((part) => part.reading),
    )
  const showRuby = reading.romaji || hasKanjiReading
  const compactRuby = !reading.romaji && hasKanjiReading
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
    if (!popover.current) return
    const rect = cssRect(popover.current)
    const gutter = 12
    const width = viewportWidth()
    if (rect.right > width - gutter) setShift(width - gutter - rect.right)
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
      if (spaces.length && (!showRuby || compactRuby))
        groups.push({ index, word: { segment: word.segment, units: spaces }, tail: [] })
      return
    }
    if (reading.romaji && spaces.length === word.units.length) return
    groups.push({ index, word, tail: [] })
  })

  const markedAt = useMemo(() => markedWords(words, marked), [words, marked])

  const body = (word: WordLetters) =>
    hasKanji(word.segment.text) ? (
      reading.furigana ? (
        <WordRuby segment={word.segment} />
      ) : (
        word.segment.text
      )
    ) : (
      <Letters
        units={displayedUnits(word, reading.romaji)}
        reading={showRuby ? reading : NO_READING}
        ruby={reading.romaji}
      />
    )

  return (
    <span
      ref={root}
      lang="ja"
      className={cx(
        styles.text,
        reading.romaji && styles.withRuby,
        compactRuby && styles.compactRuby,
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
          <Letters key={at} units={mark.units} reading={NO_READING} ruby={reading.romaji} />
        ))
        const spaceOnly = word.units.every((unit) => unit.kind === 'space')
        if (spaceOnly)
          return <span key={index}>{word.units.map((unit) => unit.text).join('')}</span>
        if (!gloss || !hints) {
          return (
            <span
              key={index}
              className={cx(
                styles.group,
                reading.romaji && styles.spaced,
                markedAt.has(index) && styles.marked,
              )}
              data-word
            >
              <span className={styles.inner}>{body(word)}</span>
              {marks}
            </span>
          )
        }
        const isOpen = open === index
        const isNew = gloss.id !== undefined && newIds.includes(gloss.id)
        return (
          <span key={index} className={cx(styles.group, !compactRuby && styles.spaced)} data-word>
            <button
              type="button"
              className={cx(styles.word, styles.inner, isNew && styles.wordNew)}
              aria-expanded={isOpen}
              onClick={() => {
                setShift(0)
                if (!isOpen && aidAudio && autoAudio) {
                  const sound = wordSound(word.segment.text, gloss.kana)
                  audioService.play(sound.text, sound)
                }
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
