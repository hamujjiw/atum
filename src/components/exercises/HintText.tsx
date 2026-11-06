import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { furiganaParts, hasKanji, tokenize, type Segment } from '@/domain/hints'
import { wordMora } from '@/domain/ruby'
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
  className?: string
}

const isKanjiWord = (segment: Segment) => Boolean(segment.gloss?.kana) && hasKanji(segment.text)

const romajiOfKana = (kana: string) =>
  wordMora(kana)
    .map((unit) => unit.romaji ?? '')
    .join('')

/**
 * Furigana di atas bagian kanji; bagian kana di kata yang sama tampil biasa. Kalau kalimatnya sedang memakai
 * romaji, bacaannya juga ditulis dalam romaji supaya satu kalimat tidak mencampur dua jenis bantuan.
 */
function Furigana({
  segment,
  visible,
  romaji,
}: {
  segment: Segment
  visible: boolean
  romaji: boolean
}) {
  return (
    <>
      {furiganaParts(segment.text, segment.gloss?.kana ?? '').map((part, index) =>
        part.reading ? (
          <ruby key={index}>
            {part.text}
            {romaji ? (
              <rt lang="ja-Latn" className={cx(!visible && styles.rtHidden)}>
                {romajiOfKana(part.reading)}
              </rt>
            ) : (
              <rt className={cx(styles.furigana, !visible && styles.rtHidden)}>{part.reading}</rt>
            )}
          </ruby>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  )
}

/** Romaji tampil untuk seluruh kata bila ada satu suku kata yang hurufnya belum dikuasai. */
function Ruby({ segment, withRuby }: { segment: Segment; withRuby: (mora: string) => boolean }) {
  const units = wordMora(segment.text, segment.gloss?.romaji)
  const visible = units.some((unit) => withRuby(unit.text))
  return (
    <>
      {units.map((unit, index) =>
        unit.romaji ? (
          <ruby key={index}>
            {unit.text}
            <rt lang="ja-Latn" className={cx(!visible && styles.rtHidden)}>
              {unit.romaji}
            </rt>
          </ruby>
        ) : (
          <span key={index}>{unit.text}</span>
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
  className,
}: HintTextProps) {
  const { taps } = useAid()
  const hints = hintsProp && taps
  const segments = useMemo(() => tokenize(text, displayGlossary), [text])
  const needsRomaji = useReadingAid()
  const needsFurigana = useFurigana()
  const withFurigana = (segment: Segment) =>
    furigana && isKanjiWord(segment) && needsFurigana(segment.text)
  const romajiShown = segments.some(
    (segment) =>
      !isKanjiWord(segment) &&
      wordMora(segment.text, segment.gloss?.romaji).some((unit) => needsRomaji(unit.text)),
  )
  const showRuby = romajiShown || segments.some(withFurigana)
  const withRuby = (mora: string) => showRuby && needsRomaji(mora)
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
    if (!showRuby) return segment.text
    if (isKanjiWord(segment))
      return <Furigana segment={segment} visible={withFurigana(segment)} romaji={romajiShown} />
    return <Ruby segment={segment} withRuby={withRuby} />
  }

  return (
    <span ref={root} lang="ja" className={cx(styles.text, showRuby && styles.withRuby, className)}>
      {segments.map((segment, index) => {
        const { gloss } = segment
        if (!gloss || !hints) {
          return (
            <span key={index} className={cx(gloss && styles.plainWord)}>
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
                {/* Cara baca hanya untuk kata berkanji yang furigananya sudah tidak tampil. */}
                {isKanjiWord(segment) && !withFurigana(segment) && (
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
