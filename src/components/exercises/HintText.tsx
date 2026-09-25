import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { tokenize, type Segment } from '@/domain/hints'
import { wordMora } from '@/domain/ruby'
import { useAid, useReadingAid } from '@/hooks/useReadingAid'
import { cx } from '@/lib/cx'
import { glossary } from '@/services/local/contentService'
import styles from './Hint.module.css'

interface HintTextProps {
  text: string
  newIds?: string[]
  openIds?: string[]
  hints?: boolean
  className?: string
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
  className,
}: HintTextProps) {
  const { taps } = useAid()
  const hints = hintsProp && taps
  const segments = useMemo(() => tokenize(text, glossary), [text])
  const needsRomaji = useReadingAid()
  const showRuby = segments.some((segment) =>
    wordMora(segment.text, segment.gloss?.romaji).some((unit) => needsRomaji(unit.text)),
  )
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

  const content = (segment: Segment) =>
    showRuby ? <Ruby segment={segment} withRuby={withRuby} /> : segment.text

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
                <span className={styles.meaning}>{gloss.meaning}</span>
                <span className={styles.reading}>{gloss.romaji}</span>
              </span>
            )}
          </button>
        )
      })}
    </span>
  )
}
