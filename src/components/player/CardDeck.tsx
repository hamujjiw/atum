import { useState } from 'react'
import { HintText } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import { Button, Cat, Icon, Jp } from '@/components/ui'
import type { CatStage } from '@/domain/catGrowth'
import type { Card, Item, RomajiMode } from '@/domain/content'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { t } from '@/strings/id'
import styles from './Player.module.css'

interface CardDeckProps {
  cards: Card[]
  index: number
  romajiMode: RomajiMode
  stage: CatStage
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

export function CardView({
  card,
  romajiMode,
  stage,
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
          {t.lesson.newKana} · {position}
        </span>
        <section className={styles.card}>
          <div className={styles.cardHero}>
            <Jp className={styles.bigKana}>{item.jp}</Jp>
            {romajiMode === 'always' && <span className={styles.cardRomaji}>{item.romaji}</span>}
            {romajiMode === 'tap' &&
              (showRomaji ? (
                <span className={styles.cardRomaji}>{item.romaji}</span>
              ) : (
                <Button variant="ghost" onClick={() => setShowRomaji(true)}>
                  {t.lesson.showRomaji}
                </Button>
              ))}
            {audioService.canPlay(item.audioText) && (
              <Button
                variant="secondary"
                icon={<Icon name="volume" size={20} />}
                onClick={() => audioService.play(item.audioText)}
              >
                {t.common.listen}
              </Button>
            )}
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
          {t.lesson.newPattern} · {position}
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
                    <HintText text={example.jp} className={styles.exampleJp} />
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
        <Cat stage={stage} mood="happy" size={130} label="" />
        <h1 className={styles.cardTitle}>{card.title}</h1>
        <p className={styles.muted}>{card.body}</p>
      </div>
    </section>
  )
}

export function CardDots({ total, index }: { total: number; index: number }) {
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

export function CardDeck({ cards, index, romajiMode, stage, items, onNext }: CardDeckProps) {
  const card = cards[index]
  if (!card) return null
  return (
    <>
      <div className={styles.body}>
        <CardView
          key={index}
          card={card}
          romajiMode={romajiMode}
          stage={stage}
          items={items}
          position={t.lesson.cardProgress(index + 1, cards.length).replace('Kartu ', '')}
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
