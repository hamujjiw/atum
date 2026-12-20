import { useEffect, useState } from 'react'
import { HintText } from '@/components/exercises/HintText'
import { groupsOfText, useViewport } from '@/hooks/useLayoutScale'
import { useAid, useReading } from '@/hooks/useReadingAid'
import { fitSentence, JP_TOKEN } from '@/domain/layoutScale'
import { hasKanji, tokenize } from '@/domain/hints'
import { displayGlossary, readingOf } from '@/services/local/contentService'
import { ListenButton } from '@/components/exercises/ListenButton'
import { TeachCard } from './TeachCard'
import { BottomSheet, Button, Cat, Icon, Jp } from '@/components/ui'
import type { Card, Item, RomajiMode } from '@/domain/content'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { t } from '@/strings'
import styles from './Player.module.css'

interface CardDeckProps {
  cards: Card[]
  index: number
  romajiMode: RomajiMode
  items: Record<string, Item>
  autoAudio?: boolean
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
  exampleIndex,
}: Omit<CardDeckProps, 'cards' | 'index' | 'onNext'> & {
  card: Card
  position: string
  exampleIndex: number
}) {
  const [showRomaji, setShowRomaji] = useState(false)

  if (card.kind === 'kana') {
    const item = items[card.itemId]
    if (!item) return null
    return (
      <>
        <span className={styles.micro}>
          {t.lesson.newKana}
          {position && ` (${position})`}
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
          {position && ` (${position})`}
        </span>
        <PatternCard card={card} items={items} exampleIndex={exampleIndex} />
      </>
    )
  }

  if (card.kind !== 'text') return null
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

const KANA_RUBY = { romaji: false, furigana: true }
const BASE_WIDTH = { romaji: false, furigana: false }

function PatternCard({
  card,
  items,
  exampleIndex,
}: {
  card: Extract<Card, { kind: 'pattern' }>
  items: Record<string, Item>
  exampleIndex: number
}) {
  const [showExplanation, setShowExplanation] = useState(false)
  const { column } = useViewport()
  const titleFit = fitSentence(groupsOfText(card.title), KANA_RUBY, column, [40, 28, 22, 20])
  const normalize = (text: string) => text.replace(/\s/g, '')
  const summary = Object.values(items)
    .find((item) => item.type === 'pattern' && normalize(item.jp) === normalize(card.title))
    ?.meaning?.replace(/\bN\d*\b/g, '…')
  const example = card.examples[exampleIndex]
  return (
    <section className={styles.patternCard}>
      <header className={styles.patternIntro}>
        {card.inline && card.use ? null : card.inline ? (
          <h1
            className={styles.patternTitle}
            lang="ja"
            style={{ fontSize: `var(${JP_TOKEN[titleFit.size]})` }}
          >
            {card.title}
          </h1>
        ) : (
          <h1>
            <button
              type="button"
              className={styles.patternTitle}
              lang={isJapanese(card.title) ? 'ja' : undefined}
              style={{ fontSize: `var(${JP_TOKEN[titleFit.size]})` }}
              aria-haspopup="dialog"
              onClick={() => setShowExplanation(true)}
            >
              {card.title}
            </button>
          </h1>
        )}
        {card.inline && card.use && <h1 className={styles.patternUse}>{card.use}</h1>}
        {card.inline && card.use ? (
          <PatternRules body={card.body} />
        ) : (
          (card.inline ? card.body : summary) && (
            <p className={styles.patternSummary}>
              {card.inline
                ? card.body
                    .split(/(は)/)
                    .map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
                : summary}
            </p>
          )
        )}
      </header>
      {card.inline
        ? card.examples.map((entry) => (
            <PatternExample key={entry.jp} example={entry} allowAid={false} />
          ))
        : example && <PatternExample example={example} />}
      {!card.inline && (
        <BottomSheet
          open={showExplanation}
          onClose={() => setShowExplanation(false)}
          title={isJapanese(card.title) ? <Jp>{card.title}</Jp> : card.title}
        >
          <p className={styles.patternExplanation}>{card.body}</p>
        </BottomSheet>
      )}
    </section>
  )
}

const JP_RUN = /([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー〜]+)/u

function withJp(text: string) {
  return text.split(JP_RUN).map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
}

/** Bagian berkanji memakai furigana untuk kanji yang belum dipelajari, sama seperti kalimat contohnya (Pedoman G45). */
function JpPart({ text }: { text: string }) {
  return hasKanji(text) ? (
    <HintText text={text} reading={KANA_RUBY} hints={false} />
  ) : (
    <Jp>{text}</Jp>
  )
}

/** Teks Jepang dengan bagian dalam [ ] diberi warna. */
function marked(text: string) {
  return text.split(/\[(.+?)\]/).map((part, index) =>
    index % 2 ? (
      <mark key={index}>
        <JpPart text={part} />
      </mark>
    ) : (
      part && <JpPart key={index} text={part} />
    ),
  )
}

/**
 * Baris aturan kartu pola. "label: A → B" menampilkan perubahan bentuk (bagian B yang berubah
 * diberi warna), "label: teks Jepang" menampilkan satu bentuk, baris lain jadi catatan kecil.
 */
function PatternRules({ body }: { body: string }) {
  return (
    <div className={styles.patternRules}>
      {body.split('\n').map((line) => {
        const match = /^([^:]*):\s*(.+)$/.exec(line)
        const [, label = '', value = ''] = match ?? []
        const arrow = /^(.+?)\s*→\s*(.+)$/.exec(value)
        if (!match || (!arrow && /[A-Za-z]/.test(value)))
          return (
            <p key={line} className={styles.patternNote}>
              {withJp(line)}
            </p>
          )
        let shown = <span lang="ja">{marked(value)}</span>
        if (arrow) {
          const [, from = '', to = ''] = arrow
          let same = 0
          while (same < from.length && from[same] === to[same]) same++
          shown = (
            <>
              <JpPart text={from.replace(/[[\]]/g, '')} />
              <Icon name="chevronRight" size={16} strokeWidth={3} />
              <span lang="ja">
                {marked(to.includes('[') ? to : `${to.slice(0, same)}[${to.slice(same)}]`)}
              </span>
            </>
          )
        }
        return (
          <dl key={line} data-arrow={arrow ? '' : undefined}>
            <dt>{withJp(label)}</dt>
            <dd>{shown}</dd>
          </dl>
        )
      })}
    </div>
  )
}

export function PatternExample({
  example,
  allowAid = true,
}: {
  example: { jp: string; meaning: string; audioText: string }
  allowAid?: boolean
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
  const fit = fitSentence(
    [groupsOfText(example.jp).flat()],
    BASE_WIDTH,
    column - (allowAid ? 52 : 64),
  )
  const aid = allowAid && reading.romaji ? readingOf(example.jp) : ''
  const sentence = allowAid ? (
    <HintText
      text={example.jp}
      size={fit.size}
      balance={fit.lines > 1}
      lines={fit.lines}
      reading={KANA_RUBY}
      hints={false}
    />
  ) : (
    <Jp
      style={{
        fontSize: `var(${JP_TOKEN[fit.size]})`,
        whiteSpace: fit.lines === 1 ? 'nowrap' : undefined,
      }}
    >
      {example.jp}
    </Jp>
  )
  return (
    <div className={styles.patternExample}>
      <div className={styles.patternRow}>
        <div className={styles.patternSentence}>
          {allowAid && (aid || (taps && glosses.size > 0)) ? (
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
      </div>
      <p className={styles.patternMeaning}>{example.meaning}</p>
      {allowAid && (
        <BottomSheet
          open={showMeanings}
          onClose={() => setShowMeanings(false)}
          title={t.teach.hint}
        >
          <div className={styles.patternAid}>
            <Jp as="p" className={styles.patternAidSentence}>
              {example.jp}
            </Jp>
            {aid && (
              <p className={styles.patternReading} lang="ja-Latn">
                {aid}
              </p>
            )}
          </div>
          {taps && (
            <dl className={styles.patternGlosses}>
              {[...glosses].map(([word, gloss]) => (
                <div key={word}>
                  <dt>
                    <Jp>{word}</Jp>
                  </dt>
                  <dd>{gloss.meaning}</dd>
                </div>
              ))}
            </dl>
          )}
        </BottomSheet>
      )}
    </div>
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

export function CardDeck({
  cards,
  index,
  romajiMode,
  items,
  autoAudio = false,
  onNext,
}: CardDeckProps) {
  const [exampleIndex, setExampleIndex] = useState(0)
  const card = cards[index]

  // Kartu ajar huruf dan contoh pola ikut diputar otomatis saat `autoAudio` menyala (seperti TeachCard kata).
  useEffect(() => {
    if (!autoAudio || !card) return
    if (card.kind === 'kana') {
      const item = items[card.itemId]
      if (item) audioService.play(item.jp, { speaker: 'kana' })
      return () => audioService.stop()
    }
    if (card.kind === 'pattern') {
      const example = card.inline ? card.examples[0] : card.examples[exampleIndex]
      if (example?.audioText) audioService.play(example.audioText)
      return () => audioService.stop()
    }
    return undefined
  }, [autoAudio, card, exampleIndex, items])

  if (!card) return null
  if (card.kind === 'word') {
    const item = items[card.itemId]
    return item ? (
      <TeachCard
        key={item.id}
        item={item}
        autoAudio={autoAudio}
        compact
        showRomaji={romajiMode !== 'never'}
        onContinue={onNext}
      />
    ) : null
  }
  const steps = (entry: Card) =>
    entry.kind === 'pattern' && !entry.inline ? Math.max(1, entry.examples.length) : 1
  const patternSteps = (list: Card[]) =>
    list.reduce((count, entry) => count + (entry.kind === 'pattern' ? steps(entry) : 0), 0)
  const total = patternSteps(cards)
  const position = patternSteps(cards.slice(0, index)) + exampleIndex
  const next = () => {
    if (card.kind === 'pattern' && !card.inline && exampleIndex + 1 < card.examples.length) {
      setExampleIndex((value) => value + 1)
    } else {
      setExampleIndex(0)
      onNext()
    }
  }
  return (
    <>
      <div className={cx(styles.body, card.kind === 'pattern' && styles.patternBody)}>
        <CardView
          key={`${index}:${exampleIndex}`}
          card={card}
          romajiMode={romajiMode}
          items={items}
          exampleIndex={exampleIndex}
          position={total > 1 ? `${position + 1} / ${total}` : ''}
        />
        {card.kind !== 'pattern' && <CardDots total={cards.length} index={index} />}
      </div>
      <div className={styles.foot}>
        <Button block onClick={next}>
          {t.common.continue}
        </Button>
      </div>
    </>
  )
}
