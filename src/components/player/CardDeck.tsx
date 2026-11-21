import { useState } from 'react'
import { HintText } from '@/components/exercises/HintText'
import { groupsOfText, useViewport } from '@/hooks/useLayoutScale'
import { useAid, useReading } from '@/hooks/useReadingAid'
import { fitSentence } from '@/domain/layoutScale'
import { tokenize } from '@/domain/hints'
import { displayGlossary, kanaOf, readingOf } from '@/services/local/contentService'
import { ListenButton } from '@/components/exercises/ListenButton'
import { BottomSheet, Button, Cat, Jp } from '@/components/ui'
import type { Card, Item, RomajiMode } from '@/domain/content'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './Player.module.css'

interface CardDeckProps {
  cards: Card[]
  index: number
  romajiMode: RomajiMode
  items: Record<string, Item>
  onNext: () => void
}

function highlight(word: string, kana: string) {
  const at = word.indexOf(kana)
  if (at < 0) return word
  return (
    <>
      {word.slice(0, at)}
      <span className={styles.highlight}>{kana}</span>
      {word.slice(at + kana.length)}
    </>
  )
}

const isJapanese = (text: string) => /[぀-ヿ一-龯]/.test(text)

function CardView({
  card,
  romajiMode,
  items,
  position,
}: Omit<CardDeckProps, 'cards' | 'index' | 'onNext'> & { card: Card; position: string }) {
  const [showRomaji, setShowRomaji] = useState(false)

  if (card.kind === 'kana') {
    const item = items[card.itemId]
    if (!item) return null
    return (
      <>
        <span className={styles.micro}>
          {t.lesson.newKana}
          {position && ` · ${position}`}
        </span>
        <section className={styles.card}>
          <div className={styles.cardHero}>
            <Jp glyph className={styles.bigKana}>
              {item.jp}
            </Jp>
            {romajiMode === 'always' && <span className={styles.cardRomaji}>{item.romaji}</span>}
            {romajiMode === 'tap' &&
              (showRomaji ? (
                <span className={styles.cardRomaji}>{item.romaji}</span>
              ) : (
                <Button variant="ghost" onClick={() => setShowRomaji(true)}>
                  {t.lesson.showRomaji}
                </Button>
              ))}
          </div>
          <div className={styles.cardRow}>
            <span className={styles.cardRowText}>
              <span className={styles.micro}>{t.lesson.example}</span>
              <Jp className={styles.exampleWord}>{highlight(card.example.jp, item.jp)}</Jp>
              <span className={styles.muted}>{card.example.meaning}</span>
            </span>
            <ListenButton text={card.example.jp} label={`${t.common.listen} ${card.example.jp}`} />
          </div>
        </section>
      </>
    )
  }

  if (card.kind === 'pattern') {
    return (
      <>
        <span className={styles.micro}>
          {t.lesson.newPattern}
          {position && ` · ${position}`}
        </span>
        <section className={cx(styles.card, styles.patternPanel)}>
          <div className={styles.patternCard}>
            <header className={styles.patternIntro}>
              <h1 className={styles.patternTitle} lang={isJapanese(card.title) ? 'ja' : undefined}>
                {card.title}
              </h1>
              <p className={styles.patternDescription}>{card.body}</p>
            </header>
            <ul className={styles.examples}>
              {card.examples.map((example) => (
                <PatternExample key={example.jp} example={example} />
              ))}
            </ul>
          </div>
        </section>
      </>
    )
  }

  return (
    <section className={styles.card}>
      <div className={styles.textCard}>
        <Cat mood="happy" size={130} label="" />
        <h1 className={styles.cardTitle}>{card.title}</h1>
        <p className={styles.muted}>{card.body}</p>
      </div>
    </section>
  )
}

const NO_READING = { romaji: false, furigana: false }

function PatternExample({
  example,
}: {
  example: { jp: string; meaning: string; audioText: string }
}) {
  const { column } = useViewport()
  const reading = useReading()
  const { taps } = useAid()
  const [showMeanings, setShowMeanings] = useState(false)
  const glosses = new Map(
    tokenize(example.jp, displayGlossary).flatMap(({ text, gloss }) =>
      gloss ? [[text, gloss] as const] : [],
    ),
  )
  // Tanpa spasi tambahan atau ruby: lebar kalimat utuh, dikurangi garis, padding, dan tombol suara.
  const fit = fitSentence([groupsOfText(example.jp).flat()], NO_READING, column - 60)
  const aid = reading.romaji ? readingOf(example.jp) : reading.furigana ? kanaOf(example.jp) : ''
  const sentence = (
    <HintText
      text={example.jp}
      size={fit.size}
      balance={fit.lines > 1}
      lines={fit.lines}
      reading={NO_READING}
      hints={false}
    />
  )
  return (
    <li>
      <div className={styles.patternSentence}>
        {taps && glosses.size > 0 ? (
          <button
            type="button"
            className={styles.patternHint}
            aria-label={`${t.teach.hint}: ${example.jp}`}
            aria-haspopup="dialog"
            onClick={() => setShowMeanings(true)}
          >
            {sentence}
          </button>
        ) : (
          sentence
        )}
      </div>
      <ListenButton text={example.audioText} label={`${t.common.listen} ${example.jp}`} />
      {aid && (
        <p className={styles.patternReading} lang={reading.romaji ? 'ja-Latn' : 'ja'}>
          {aid}
        </p>
      )}
      <p className={styles.patternMeaning}>{example.meaning}</p>
      <BottomSheet open={showMeanings} onClose={() => setShowMeanings(false)} title={t.teach.hint}>
        <dl className={styles.patternGlosses}>
          {[...glosses].map(([word, gloss]) => (
            <div key={word}>
              <dt lang="ja">{word}</dt>
              <dd>{gloss.meaning}</dd>
            </div>
          ))}
        </dl>
      </BottomSheet>
    </li>
  )
}

function CardDots({ total, index }: { total: number; index: number }) {
  if (total < 2) return null
  return (
    <div className={styles.dots} role="img" aria-label={t.lesson.cardProgress(index + 1, total)}>
      {Array.from({ length: total }, (_, dot) => (
        <span
          key={dot}
          className={cx(dot === index && styles.dotOn, dot < index && styles.dotPast)}
        />
      ))}
    </div>
  )
}

export function CardDeck({ cards, index, romajiMode, items, onNext }: CardDeckProps) {
  const card = cards[index]
  if (!card) return null
  return (
    <>
      <div className={cx(styles.body, card.kind === 'pattern' && styles.patternBody)}>
        <CardView
          key={index}
          card={card}
          romajiMode={romajiMode}
          items={items}
          position={
            cards.length > 1
              ? t.lesson.cardProgress(index + 1, cards.length).replace('Kartu ', '')
              : ''
          }
        />
        <CardDots total={cards.length} index={index} />
      </div>
      <div className={styles.foot}>
        <Button block onClick={onNext}>
          {t.common.continue}
        </Button>
      </div>
    </>
  )
}
