import { Mastery } from '@/components/ui/Mastery'
import { Fragment, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon, Jp, ProgressBar } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import type { Item, KanjiWord } from '@/domain/content'
import { ReadingWord } from '@/components/exercises/HintText'
import { kanjiOrder, kanjiWordId, nextKanjiToLearn } from '@/domain/kanjiSession'
import { kanjiShelves } from '@/domain/kanjiShelves'
import { useAppState } from '@/hooks/useAppState'
import { audioService } from '@/services'
import { kanaToRomaji } from '@/domain/romaji'
import { citySigns, course, itemsById, kanjiReadings } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './KanaTable.module.css'

const kanji = kanjiOrder(itemsById)
const shelves = kanjiShelves(course, kanji)

function KanjiGlyph({ text }: { text: string }) {
  return (
    <ReadingWord
      text={text}
      kana={kanjiReadings.get(text)?.[0] ?? ''}
      rtClassName={styles.exampleRt}
    />
  )
}

/** Papan kota tempat kanji ini ditemui (Kanji di Jalan). */
const signsOf = (item: Item) => citySigns.filter((sign) => sign.kanji.includes(item.id))

function levelText(level: number) {
  return level === 0 ? t.kana.notLearned : t.kana.level(level)
}

function WithReading({ word }: { word: KanjiWord }) {
  return (
    <Jp className={styles.exampleJp}>
      <ReadingWord text={word.jp} kana={word.kana} rtClassName={styles.exampleRt} />
    </Jp>
  )
}

/** Tab Huruf bagian Kanji: kanji dari Tahap 2 dan seterusnya, dilatih di dalam kata, belajar 2 per sesi. */
export function KanjiBoard({ host }: { host: ReactNode }) {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const [open, setOpen] = useState<Item | null>(null)

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const wordLevel = (jp: string) => srs.kanji?.[kanjiWordId(jp)]?.lvl ?? 0
  const upcoming = nextKanjiToLearn(itemsById, srs.items)
  const next = new Set(upcoming.map((item) => item.id))
  const learned = kanji.filter((item) => level(item.id) > 0).length
  const openLevel = open ? level(open.id) : 0
  const words = open?.words ?? []
  const signs = open ? signsOf(open) : []

  const tap = (item: Item) => {
    audioService.play(item.words?.[0]?.kana ?? item.audioText)
    setOpen(item)
  }

  const stateOf = (item: Item) =>
    level(item.id) > 0 ? 'stamped' : next.has(item.id) ? 'next' : 'open'

  return (
    <>
      <section className={styles.hero}>
        <h1 className="sr-only">{t.kana.kanjiTitle}</h1>
        <div className={styles.heroProgress}>
          <ProgressBar
            value={learned / kanji.length}
            tone="primary"
            label={t.kana.stamped(learned, kanji.length)}
          />
          <span className={page.micro} aria-hidden="true">
            {learned} / {kanji.length}
          </span>
        </div>
        {upcoming.length > 0 && (
          <Button block onClick={() => navigate('/pelajari-kana/kanji')}>
            {t.kana.learnNextKanji(upcoming.length)}
          </Button>
        )}
        {learned > 0 && (
          <Button
            block
            variant={upcoming.length > 0 ? 'secondary' : 'primary'}
            onClick={() => navigate('/latihan-kana/kanji')}
          >
            {t.kana.practiceTitle}
          </Button>
        )}
      </section>

      {shelves.map((shelf, index) => {
        const stampedHere = shelf.kanji.filter((item) => level(item.id) > 0).length
        return (
          <Fragment key={shelf.id}>
            <section className={styles.shelf}>
              <div className={styles.shelfHead}>
                <h2 className={styles.shelfTitle}>{t.kana.shelves[shelf.id]}</h2>
                <span className={styles.shelfCount}>
                  {stampedHere} / {shelf.kanji.length}
                </span>
              </div>
              <ProgressBar
                value={stampedHere / shelf.kanji.length}
                tone="success"
                label={t.kana.shelves[shelf.id]}
              />
              <div className={styles.shelfGrid}>
                {shelf.kanji.map((item) => {
                  const state = stateOf(item)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={styles.tile}
                      data-state={state}
                      aria-label={t.kana.cellLabel(
                        item.jp,
                        item.meaning ?? '',
                        levelText(level(item.id)),
                      )}
                      onClick={() => tap(item)}
                    >
                      <Jp className={styles.tileGlyph}>
                        <KanjiGlyph text={item.jp} />
                      </Jp>
                      {state === 'stamped' && (
                        <Mastery level={level(item.id)} size={22} className={styles.tilePaw} />
                      )}
                    </button>
                  )
                })}
              </div>
            </section>
            {/* Miko menyapa di bawah rak pertama, bukan di atas isi tab. */}
            {index === 0 && host}
          </Fragment>
        )
      })}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)}>
        {open && (
          <div className={styles.sheet}>
            <div className={styles.sheetHero}>
              <Jp glyph className={styles.sheetKana}>
                <KanjiGlyph text={open.jp} />
              </Jp>
              <span className={styles.sheetText}>
                <span className={styles.sheetMeaning}>{open.meaning}</span>
                <span className={styles.sheetLevel}>
                  {openLevel > 0 && (
                    <Mastery level={openLevel} size={20} className={styles.cellPaw} />
                  )}
                  {levelText(openLevel)}
                </span>
              </span>
            </div>
            <dl className={styles.readings}>
              {open.on && (
                <div className={styles.readingRow}>
                  <dt>{t.teach.onyomi}</dt>
                  <dd lang="ja">{open.on}</dd>
                </div>
              )}
              {open.kun && (
                <div className={styles.readingRow}>
                  <dt>{t.teach.kunyomi}</dt>
                  <dd lang="ja">{open.kun}</dd>
                </div>
              )}
            </dl>
            {words.length > 0 && (
              <div className={styles.example}>
                <span className={page.micro}>{t.teach.usedIn}</span>
                {words.map((word) => (
                  <button
                    key={word.jp}
                    type="button"
                    className={styles.exampleRow}
                    onClick={() => audioService.play(word.kana)}
                  >
                    <WithReading word={word} />
                    <span className={page.grow}>
                      <span>{word.meaning}</span>
                      <span className={page.micro}>{kanaToRomaji(word.kana)}</span>
                    </span>
                    {wordLevel(word.jp) > 0 && (
                      <Mastery
                        level={wordLevel(word.jp)}
                        size={18}
                        className={styles.cellPaw}
                        label={levelText(wordLevel(word.jp))}
                      />
                    )}
                    <Icon name="volume" size={20} className={styles.exampleIcon} />
                  </button>
                ))}
              </div>
            )}
            {signs.length > 0 && (
              <div className={styles.example}>
                <span className={page.micro}>{t.kana.inTown}</span>
                <ul className={styles.signList}>
                  {signs.map((sign) => (
                    <li key={sign.jp} className={styles.signChip}>
                      <span className={styles.signChipText} lang="ja">
                        <KanjiRuby text={sign.jp} kana={sign.kana} />
                      </span>
                      <span className={page.micro}>
                        {sign.place} · {sign.meaning}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </>
  )
}
