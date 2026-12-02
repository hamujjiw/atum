import { Icon, Jp } from '@/components/ui'
import type { Card } from '@/domain/content'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './MarksCard.module.css'

/** Kana di teks ditulis sebagai teks Jepang; tanda ゛ ゜ yang berdiri sendiri dibesarkan supaya terbaca. */
function withKana(text: string) {
  return text.split(/([぀-ヿ]+)/u).map((part, index) =>
    index % 2 === 0 ? (
      part
    ) : (
      <Jp key={index} className={/^[゛゜]$/u.test(part) ? styles.mark : undefined}>
        {part}
      </Jp>
    ),
  )
}

function Letter({ kana }: { kana: string }) {
  return (
    <button
      type="button"
      className={styles.letter}
      lang="ja"
      aria-label={`${t.common.listen} ${kana}`}
      onClick={() => audioService.play(kana, { speaker: 'kana' })}
    >
      {kana}
    </button>
  )
}

/** Kartu tanda bunyi ゛ dan ゜ (Paw 1): pasangan huruf yang bisa diketuk untuk didengar, tanpa romaji. */
export function MarksCard({ card }: { card: Extract<Card, { kind: 'marks' }> }) {
  return (
    <section className={styles.card} aria-labelledby="marks-title">
      <h1 id="marks-title" className={styles.title}>
        {card.title}
      </h1>
      <p className={styles.body}>{withKana(card.body)}</p>
      <ul className={styles.pairs}>
        {card.pairs.map((pair) => (
          <li key={`${pair.from}${pair.to}`} className={styles.pair}>
            <Letter kana={pair.from} />
            <Icon name="chevronRight" size={20} className={styles.arrow} />
            <Letter kana={pair.to} />
            <span className={styles.note}>{withKana(pair.note)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
