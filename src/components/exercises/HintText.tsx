import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  furiganaParts,
  hasKanji,
  isKanjiWord,
  isWord,
  pieces,
  tokenize,
  type Segment,
} from '@/domain/hints'
import { romajiModeFor } from '@/domain/readingMode'
import { kanaToRomaji } from '@/domain/romaji'
import { useAid, useFurigana, useReadingAid } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { displayGlossary } from '@/services/local/contentService'
import styles from './Hint.module.css'

interface HintTextProps {
  text: string
  newIds?: string[]
  openIds?: string[]
  hints?: boolean
  /** false untuk soal cara baca kanji: furigana disembunyikan. */
  furigana?: boolean
  /** Teks lain yang tampil bersama (ubin satu soal): mode bacaan dihitung untuk semuanya sekaligus. */
  group?: string[]
  className?: string
}

const SPACE = /^\s+$/

/** Romaji satu kata utuh, termasuk okurigana dan konjugasinya (行きました jadi ikimashita). */
function romajiOf(segment: Segment): string {
  const { gloss } = segment
  if (gloss?.romaji) return gloss.romaji
  return kanaToRomaji(gloss?.kana ?? segment.text)
}

/**
 * Satu aturan bacaan untuk semua tampilan: kalau ada kata yang perlu romaji, setiap kata (termasuk kata
 * berkanji) diberi romaji kata utuh dan tidak pernah furigana kana; kalau tidak, hanya kata berkanji diberi kana.
 */
function useRomajiMode(texts: string[], furigana = true): boolean {
  const needsRomaji = useReadingAid()
  const key = texts.join('\n')
  return useMemo(
    () => romajiModeFor(key.split('\n'), displayGlossary, needsRomaji, furigana),
    [key, needsRomaji, furigana],
  )
}

/**
 * Satu kata berkanji di papan Kata, Huruf, dan kartu belajar: romaji kata utuh kalau bantuan romaji aktif,
 * kalau tidak furigana di atas kanjinya.
 */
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
  const romajiOn = useRomajiMode([text])
  if (romajiOn) {
    return (
      <ruby>
        {text}
        <rt lang="ja-Latn" className={rtClassName}>
          {romaji || kanaToRomaji(kana)}
        </rt>
      </ruby>
    )
  }
  return (
    <>
      {furiganaParts(text, kana).map((part, index) =>
        part.reading ? (
          <ruby key={index}>
            {part.text}
            <rt className={rtClassName}>{part.reading}</rt>
          </ruby>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  )
}

/** Romaji di tengah atas satu kata utuh. */
function WordRomaji({ segment, hidden }: { segment: Segment; hidden: boolean }) {
  return (
    <ruby>
      {segment.text}
      <rt lang="ja-Latn" className={cx(hidden && styles.rtHidden)}>
        {romajiOf(segment)}
      </rt>
    </ruby>
  )
}

/** Furigana di atas bagian kanji; okurigana di kata yang sama tampil biasa, seperti furigana di buku. */
function Furigana({ segment }: { segment: Segment }) {
  return (
    <>
      {furiganaParts(segment.text, segment.gloss?.kana ?? '').map((part, index) =>
        part.reading ? (
          <ruby key={index}>
            {part.text}
            <rt className={styles.furigana}>{part.reading}</rt>
          </ruby>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  )
}

/** Teks Jepang dengan romaji di atas tiap suku kata dan kata yang bisa diketuk untuk melihat arti. */
export function HintText({
  text,
  newIds = [],
  openIds = [],
  hints: hintsProp = true,
  furigana = true,
  group,
  className,
}: HintTextProps) {
  const { taps } = useAid()
  const hints = hintsProp && taps
  const segments = useMemo(() => pieces(tokenize(text, displayGlossary)), [text])
  const needsFurigana = useFurigana()
  const withFurigana = (segment: Segment) =>
    furigana && isKanjiWord(segment) && needsFurigana(segment.text)
  const romajiShown = useRomajiMode(group ?? [text], furigana)
  // Bacaan berlaku untuk seluruh kalimat: begitu satu kata perlu bantuan, semua kata diberi bacaan supaya
  // tidak ada kata yang bolong di tengah kalimat.
  const furiganaShown = !romajiShown && segments.some(withFurigana)
  const showRuby = romajiShown || furiganaShown
  const [open, setOpen] = useState<number | null>(() => {
    if (!hints) return null
    const index = segments.findIndex((segment) => openIds.includes(segment.gloss?.id ?? ''))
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

  const content = (segment: Segment) => {
    if (!showRuby || !isWord(segment.text)) return segment.text
    // Soal cara baca kanji: bacaan kata berkanji tidak boleh tampil.
    const hidden = !furigana && hasKanji(segment.text)
    if (romajiShown) return <WordRomaji segment={segment} hidden={hidden} />
    if (isKanjiWord(segment) && !hidden) return <Furigana segment={segment} />
    return segment.text
  }

  return (
    <span ref={root} lang="ja" className={cx(styles.text, showRuby && styles.withRuby, className)}>
      {segments.map((segment, index) => {
        const { gloss } = segment
        if (showRuby && SPACE.test(segment.text)) return null
        if (!gloss || !hints) {
          return (
            <span key={index} className={cx(isWord(segment.text) && styles.plainWord)}>
              {content(segment)}
            </span>
          )
        }
        const isOpen = open === index
        const isNew = gloss.id !== undefined && newIds.includes(gloss.id)
        return (
          <button
            key={index}
            type="button"
            className={cx(styles.word, isNew && styles.wordNew)}
            aria-expanded={isOpen}
            onClick={() => {
              setShift(0)
              setOpen(isOpen ? null : index)
            }}
          >
            {content(segment)}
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
                {isKanjiWord(segment) && !showRuby && (
                  <span className={styles.reading} lang="ja">
                    {gloss.kana}
                  </span>
                )}
              </span>
            )}
          </button>
        )
      })}
    </span>
  )
}
