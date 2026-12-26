import { useEffect, useRef, useState } from 'react'
import { Button, Card, Icon, Jp } from '@/components/ui'
import type { Item } from '@/domain/content'
import { ReadingWord } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import { MemoryPicture } from '@/components/exercises/MemoryHint'
import { itemSound } from '@/domain/itemSound'
import { useMemory, type Memory } from '@/hooks/useMemory'
import { katakanaToHiragana } from '@/domain/romaji'
import { JP_TOKEN } from '@/domain/layoutScale'
import { kanjiGlyphReading } from '@/domain/kanjiGlyph'
import { useChoiceSize } from '@/hooks/useLayoutScale'
import { AidContext, PLACEMENT_AID, useKanjiLearned } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { cx } from '@/lib/cx'
import { romajiOf } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './Teach.module.css'
import player from './Player.module.css'
import page from '@/components/app/Page.module.css'

interface TeachCardProps {
  item: Item
  autoAudio: boolean
  compact?: boolean
  onContinue: () => void
  showRomaji?: boolean
  /** Petunjuk cek volume, hanya di huruf pertama pengguna baru. */
  soundHint?: boolean
  /** Dikenalkan ulang, jadi labelnya bukan kata atau kanji baru. */
  again?: boolean
}

const SMALL_Y: Record<string, string> = {
  ゃ: 'ya',
  ゅ: 'yu',
  ょ: 'yo',
  ャ: 'ya',
  ュ: 'yu',
  ョ: 'yo',
}

function Tile({ kana, romaji }: { kana: string; romaji?: string }) {
  return (
    <span className={styles.part}>
      <Jp className={styles.partKana}>{kana}</Jp>
      {romaji && <span className={styles.partRomaji}>{romaji}</span>}
    </span>
  )
}

interface TileData {
  kana: string
  romaji?: string
}

function relationOf(item: Item): { tiles: TileData[]; note: string } | null {
  const chars = [...item.jp]
  const [first = '', second = ''] = chars
  const [base = '', mark] = [...item.jp.normalize('NFD')]
  if (chars.length === 2 && SMALL_Y[second]) {
    return {
      tiles: [
        { kana: first, romaji: romajiOf(first) },
        { kana: second, romaji: SMALL_Y[second] },
      ],
      note: t.teach.yoonNote,
    }
  }
  if (chars.length === 1 && (mark === '\u3099' || mark === '\u309a')) {
    const dakuten = mark === '\u3099'
    return {
      tiles: [{ kana: base, romaji: romajiOf(base) }, { kana: dakuten ? '゛' : '゜' }],
      note: dakuten ? t.teach.dakutenNote : t.teach.handakutenNote,
    }
  }
  const hira = katakanaToHiragana(item.jp)
  if (item.id.startsWith('kana:kata:') && hira !== item.jp) {
    return { tiles: [{ kana: hira, romaji: item.romaji }], note: t.teach.katakanaNote }
  }
  return null
}

/** Hubungan huruf baru dengan huruf yang sudah dikenal: dakuten, yōon, atau pasangan hiragana. */
function Relation({ item, showRomaji }: { item: Item; showRomaji: boolean }) {
  const relation = relationOf(item)
  if (!relation) return null
  return (
    <div className={styles.relation}>
      <div className={styles.breakdown}>
        {relation.tiles.map((tile, index) => (
          <span key={index} className={styles.relationStep}>
            {index > 0 && <span aria-hidden="true">+</span>}
            <Tile kana={tile.kana} romaji={showRomaji ? tile.romaji : undefined} />
          </span>
        ))}
        <span className={styles.relationStep}>
          <span aria-hidden="true">=</span>
          <Tile kana={item.jp} romaji={showRomaji ? item.romaji : undefined} />
        </span>
      </div>
      <span className={styles.relationNote}>{relation.note}</span>
    </div>
  )
}

const KANJI_CARD_WORDS = 3

/** Arti, bacaan on dan kun, serta kata-kata yang memakai kanji baru ini (tugas 19). */
function KanjiFacts({ item, compact }: { item: Item; compact: boolean }) {
  const words = (item.words ?? []).slice(0, KANJI_CARD_WORDS)
  return (
    <>
      <span className={styles.meaning}>{item.meaning}</span>
      <dl className={styles.readings}>
        {item.on && (
          <div className={page.between}>
            <dt className={styles.readingLabel}>{t.teach.onyomi}</dt>
            <dd lang="ja">{item.on}</dd>
          </div>
        )}
        {item.kun && (
          <div className={page.between}>
            <dt className={styles.readingLabel}>{t.teach.kunyomi}</dt>
            <dd lang="ja">{item.kun}</dd>
          </div>
        )}
      </dl>
      {words.length > 0 && (
        <div className={styles.kanjiExample}>
          <span className={styles.readingLabel}>{t.teach.usedIn}</span>
          <ul className={styles.kanjiWords}>
            {words.map((word) => (
              <li key={word.jp} className={styles.kanjiWord}>
                <Jp className={cx(styles.exampleWord, words.length > 1 && styles.exampleWordSmall)}>
                  <ReadingWord text={word.jp} kana={word.kana} />
                </Jp>
                {(!compact || word.meaning !== item.meaning) && (
                  <span className={styles.exampleMeaning}>{word.meaning}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  )
}

/** Enter melanjutkan kartu, kecuali fokusnya di kontrol lain. */
function useEnterKey(onContinue: () => void) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== 'Enter' ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.defaultPrevented
      ) {
        return
      }
      if (document.querySelector('dialog[open]')) return
      const active = document.activeElement
      if (
        active &&
        active !== document.body &&
        active.closest('button, a, input, textarea, select, dialog, [role="dialog"]')
      ) {
        return
      }
      onContinue()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onContinue])
}

/** Huruf diputar dari klip hurufnya sendiri; kanji dan kata dari bacaan yang tampil. */
const play = (item: Item, slow = false) => {
  const { text, speaker } = itemSound(item)
  audioService.play(text, { slow, speaker })
}

function FactCard({
  item,
  autoAudio,
  compact = false,
  onContinue,
  showRomaji = false,
  soundHint = false,
  again = false,
}: TeachCardProps) {
  const isKanjiLearned = useKanjiLearned()
  const carrier = item.id.startsWith('kanjicarrier:')
  const kanjiCard = carrier || item.type === 'kanji'
  const raisedCard = kanjiCard || (item.type === 'kana' && !compact)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (
      document.activeElement instanceof HTMLElement &&
      document.activeElement.matches(':focus-visible')
    ) {
      button.current?.focus({ preventScroll: true })
    }
    if (autoAudio) play(item)
    return () => audioService.stop()
  }, [item, autoAudio])

  useEnterKey(onContinue)

  const kind = {
    kana: t.teach.newKana,
    kanji: t.teach.newKanji,
    vocab: t.teach.newWord,
    pattern: t.teach.newPattern,
  }[item.type]
  const glyph = item.type === 'kana' || item.type === 'kanji'
  const wordSize = useChoiceSize('learn', glyph ? [] : [item.kanji ?? item.jp])
  const Chip = compact ? 'h1' : 'span'
  const Surface = raisedCard ? 'section' : Card

  return (
    <>
      <div
        className={
          carrier || item.type === 'kanji'
            ? cx(player.body, player.patternBody, styles.kanjiBody)
            : cx(styles.body, compact && styles.compact, soundHint && styles.withSound)
        }
      >
        <Chip className={styles.chip}>
          <Icon name="star" size={14} strokeWidth={2.6} />
          {again ? t.teach.again : kind}
        </Chip>
        <Surface
          as={raisedCard ? undefined : 'section'}
          className={cx(styles.card, raisedCard && styles.raisedCard)}
          style={
            item.type === 'kanji' ? { gap: 'var(--space-2)', padding: 'var(--space-4)' } : undefined
          }
        >
          {item.emoji && (
            <span className={styles.emoji} aria-hidden="true">
              {item.emoji}
            </span>
          )}
          <Jp
            glyph={glyph && item.type !== 'kanji'}
            size={item.type === 'kanji' ? 'kana' : 'inherit'}
            className={glyph ? styles.kana : styles.word}
            style={glyph ? undefined : { fontSize: `var(${JP_TOKEN[wordSize]})` }}
          >
            {item.type === 'kanji' || carrier ? (
              <AidContext value={PLACEMENT_AID}>
                {item.type === 'kanji' && isKanjiLearned(item.jp) ? (
                  item.jp
                ) : (
                  <ReadingWord
                    text={item.jp}
                    kana={
                      item.type === 'kanji'
                        ? (item.kana ?? kanjiGlyphReading(item))
                        : (item.kana ?? item.audioText)
                    }
                  />
                )}
              </AidContext>
            ) : (
              <ReadingWord text={item.kanji ?? item.jp} kana={item.kana ?? item.audioText} />
            )}
          </Jp>
          {item.type === 'kanji' ? (
            <AidContext value={PLACEMENT_AID}>
              <KanjiFacts item={item} compact={compact} />
            </AidContext>
          ) : item.type === 'kana' ? (
            <>
              {showRomaji && (
                <span className={styles.reading}>
                  <span className={styles.readingLabel}>{t.teach.readAs}</span>
                  {item.romaji}
                </span>
              )}
              <Relation item={item} showRomaji={showRomaji} />
            </>
          ) : (
            <>
              {item.meaning && (
                <span className={carrier ? styles.reading : styles.meaning}>
                  {carrier ? item.meaning : `= ${item.meaning}`}
                </span>
              )}
            </>
          )}
          <div className={styles.listen}>
            {raisedCard && !compact ? (
              <>
                <Button
                  variant="secondary"
                  icon={<Icon name="volume" size={20} />}
                  aria-label={t.common.listen}
                  onClick={() => play(item)}
                >
                  {t.common.listen}
                </Button>
                {item.type !== 'kana' && (
                  <Button
                    variant="secondary"
                    size="icon"
                    icon={<Icon name="turtle" size={20} />}
                    aria-label={t.common.listenSlow}
                    onClick={() => play(item, true)}
                  />
                )}
              </>
            ) : (
              <>
                <ListenButton text={itemSound(item).text} options={itemSound(item)} />
                {item.type !== 'kana' && !compact && (
                  <ListenButton
                    text={itemSound(item).text}
                    label={t.common.listenSlow}
                    options={{ ...itemSound(item), slow: true }}
                  />
                )}
              </>
            )}
          </div>
        </Surface>
        {soundHint && <p className={styles.soundHint}>{t.teach.soundHint}</p>}
        {item.mnemonic && (
          <p className={styles.mnemonic}>
            <Icon name="bulb" size={22} className={styles.bulb} />
            <span>
              <span className={styles.mnemonicLabel}>{t.teach.remember}</span>
              {item.mnemonic}
            </span>
          </p>
        )}
      </div>
      <div className={cx(styles.foot, compact && styles.compactFoot)}>
        <Button ref={button} block onClick={onContinue}>
          {compact ? t.common.continue : t.teach.gotIt}
        </Button>
      </div>
    </>
  )
}

/** Kartu huruf atau kata baru, lalu halaman cara ingat untuk huruf yang punya. */
export function TeachCard(props: TeachCardProps) {
  const { item, compact = false, onContinue } = props
  const [remembering, setRemembering] = useState(false)
  const kana = item.type === 'kana' && !compact
  const memory = useMemory(item.jp, kana ? 'kana' : item.type === 'kanji' ? 'kanji' : null)
  return remembering && memory ? (
    <RememberCard memory={memory} compact={compact} onContinue={onContinue} />
  ) : (
    <FactCard {...props} onContinue={memory ? () => setRemembering(true) : onContinue} />
  )
}

interface RememberCardProps {
  memory: Memory
  compact: boolean
  onContinue: () => void
}

function RememberCard({ memory, compact, onContinue }: RememberCardProps) {
  useEnterKey(onContinue)
  return (
    <>
      <div className={cx(player.body, player.patternBody, styles.kanjiBody)}>
        <h1 className={styles.chip}>
          <Icon name="bulb" size={14} strokeWidth={2.6} />
          {t.teach.remember}
        </h1>
        <section className={cx(styles.card, styles.raisedCard)}>
          <MemoryPicture memory={memory} />
        </section>
      </div>
      <div className={cx(styles.foot, compact && styles.compactFoot)}>
        <Button block onClick={onContinue}>
          {t.common.continue}
        </Button>
      </div>
    </>
  )
}
