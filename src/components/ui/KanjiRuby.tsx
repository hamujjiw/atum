import { hasKanji, pieces, tokenize, type Segment } from '@/domain/hints'
import { unreadKanjiParts, useKanjiLearned } from '@/hooks/useReadingAid'
import { displayGlossary } from '@/services/local/contentService'
import styles from './Jp.module.css'

export function WordRuby({
  segment: { text, gloss },
  rtClassName,
  overhang = false,
}: {
  segment: Segment
  rtClassName?: string
  overhang?: boolean
}) {
  const isKanjiLearned = useKanjiLearned()
  return unreadKanjiParts({ text, gloss }, isKanjiLearned).map((part, index) => {
    if (!part.reading) return part.text
    const ruby = (
      <ruby key={index} className={styles.annotation}>
        {part.text}
        <rt className={rtClassName}>{part.reading}</rt>
      </ruby>
    )
    return overhang ? (
      <span key={index} className={styles.rubyWidth} data-ruby-base={part.text}>
        <span className={styles.rubyOverlay}>{ruby}</span>
      </span>
    ) : (
      ruby
    )
  })
}

export function KanjiRuby({ text, kana }: { text: string; kana?: string }) {
  if (!hasKanji(text)) return text
  if (kana) return <WordRuby segment={{ text, gloss: { kana, romaji: '', meaning: '' } }} />
  return pieces(tokenize(text, displayGlossary)).map((segment, index) => (
    <WordRuby key={index} segment={segment} />
  ))
}
