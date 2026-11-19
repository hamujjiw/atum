import { useState } from 'react'
import { HintText } from '@/components/exercises/HintText'
import { useSentenceFit, useViewport } from '@/hooks/useLayoutScale'
import { ListenButton } from '@/components/exercises/ListenButton'
import { Button, Cat, Jp } from '@/components/ui'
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
        <section className={styles.card}>
          <div className={styles.patternCard}>
            <h1 className={styles.patternTitle} lang={isJapanese(card.title) ? 'ja' : undefined}>
              {card.title}
            </h1>
            <p className={styles.muted}>{card.body}</p>
            <ul className={styles.examples}>
              {card.examples.map((example) => (
                <li key={example.jp}>
                  <ListenButton
                    text={example.audioText}
                    label={`${t.common.listen} ${example.jp}`}
                  />
                  <span className={styles.cardRowText}>
                    <ExampleSentence text={example.jp} />
                    <span className={styles.muted}>{example.meaning}</span>
                  </span>
                </li>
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

/** Contoh kalimat di kartu pola: satu baris kalau muat (Pedoman bagian 4a), ruangnya kolom dikurangi isi kartu dan tombol suara. */
function ExampleSentence({ text }: { text: string }) {
  const { column } = useViewport()
  const fit = useSentenceFit(text, column - 98)
  return <HintText text={text} size={fit.size} balance={fit.lines > 1} lines={fit.lines} />
}

function CardDots({ total, index }: { total: number; index: number }) {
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
      <div className={styles.body}>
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
