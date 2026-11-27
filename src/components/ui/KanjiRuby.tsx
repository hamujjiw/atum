import { hasKanji, pieces, tokenize, type Segment } from '@/domain/hints'
import { unreadKanjiParts, useKanjiLearned } from '@/hooks/useReadingAid'
import { displayGlossary } from '@/services/local/contentService'
import styles from './Jp.module.css'

export function WordRuby({
  segment: { text, gloss },
  rtClassName,
}: {
  segment: Segment
  rtClassName?: string
}) {
  const isKanjiLearned = useKanjiLearned()
  if (!hasKanji(text)) return text
  return (
    <span className={styles.rubyWord}>
      {unreadKanjiParts({ text, gloss }, isKanjiLearned).map((part, index) =>
        part.reading ? (
          <ruby key={index} className={styles.annotation} data-furigana>
            {part.text}
            <rt className={rtClassName}>
              <span>{part.reading}</span>
            </rt>
          </ruby>
        ) : (
          part.text
        ),
      )}
    </span>
  )
}

export function KanjiRuby({ text, kana }: { text: string; kana?: string }) {
  if (!hasKanji(text)) return text
  if (kana) return <WordRuby segment={{ text, gloss: { kana, romaji: '', meaning: '' } }} />
  return pieces(tokenize(text, displayGlossary)).map((segment, index) => (
    <WordRuby key={index} segment={segment} />
  ))
}
