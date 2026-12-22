import { useLayoutEffect, useRef } from 'react'
import { hasKanji, pieces, tokenize, type Segment } from '@/domain/hints'
import { unreadKanjiParts, useKanjiLearned } from '@/hooks/useReadingAid'
import { observeJukugoRuby, rubyScopeOf } from '@/lib/alignJukugoRuby'
import { displayGlossary, loneKanjiReading } from '@/services/local/contentService'
import styles from './Jp.module.css'

export function WordRuby({
  segment: { text, gloss },
  rtClassName,
}: {
  segment: Segment
  rtClassName?: string
}) {
  const isKanjiLearned = useKanjiLearned()
  const root = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const node = root.current
    if (!node) return
    return observeJukugoRuby(rubyScopeOf(node))
  }, [text, gloss?.kana, isKanjiLearned])

  if (!hasKanji(text)) return text
  return (
    <span ref={root} className={styles.rubyWord}>
      {unreadKanjiParts({ text, gloss }, isKanjiLearned).map((part, index) => {
        if (!part.reading) return part.text
        const spans = part.spans ?? [{ text: part.text, reading: part.reading }]
        return (
          <ruby
            key={index}
            className={styles.annotation}
            data-furigana
            data-jukugo={spans.length > 1 ? 'true' : undefined}
          >
            <span className={styles.rubyBase} data-ruby-base>
              {spans.map((span, spanIndex) => (
                <span key={spanIndex} data-ruby-char>
                  {span.text}
                </span>
              ))}
            </span>
            <rt className={rtClassName}>
              <span className={styles.rtTrack} data-ruby-track>
                {spans.map((span, spanIndex) => (
                  <span key={spanIndex} data-ruby-part>
                    {span.reading}
                  </span>
                ))}
              </span>
            </rt>
          </ruby>
        )
      })}
    </span>
  )
}

export function KanjiRuby({ text, kana }: { text: string; kana?: string }) {
  if (!hasKanji(text)) return text
  const reading = kana ?? loneKanjiReading(text)
  if (reading)
    return <WordRuby segment={{ text, gloss: { kana: reading, romaji: '', meaning: '' } }} />
  return pieces(tokenize(text, displayGlossary)).map((segment, index) => (
    <WordRuby key={index} segment={segment} />
  ))
}
