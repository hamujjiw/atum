import { Fragment, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon, Jp, Paw, ProgressBar } from '@/components/ui'
import { citiesOf } from '@/domain/city'
import type { Item, KanjiWord } from '@/domain/content'
import { furiganaParts } from '@/domain/hints'
import { kanjiOrder, kanjiWordId, nextKanjiToLearn } from '@/domain/kanjiSession'
import { kanjiShelves } from '@/domain/kanjiShelves'
import { useAppState } from '@/hooks/useAppState'
import { useCourseView } from '@/hooks/useCourseView'
import { useReachedKanji } from '@/hooks/useReachedKanji'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { kanaToRomaji } from '@/domain/romaji'
import { citySigns, course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './KanaTable.module.css'

const kanji = kanjiOrder(itemsById)
const cities = citiesOf(course)
const shelves = kanjiShelves(course, kanji)

/** Papan kota tempat kanji ini ditemui (Kanji di Jalan). */
const signsOf = (item: Item) => citySigns.filter((sign) => sign.kanji.includes(item.id))

function levelText(level: number) {
  return level === 0 ? t.kana.notLearned : t.kana.level(level)
}

function WithReading({ word }: { word: KanjiWord }) {
  return (
    <Jp className={styles.exampleJp}>
      {furiganaParts(word.jp, word.kana).map((part, index) =>
        part.reading ? (
          <ruby key={index}>
            {part.text}
            <rt className={styles.exampleRt}>{part.reading}</rt>
          </ruby>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </Jp>
  )
}

/** Tab Huruf bagian Kanji: kanji dari Tahap 2 dan seterusnya, dilatih di dalam kata, belajar 2 per sesi. */
export function KanjiBoard({ host }: { host: ReactNode }) {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const view = useCourseView()
  const reached = useReachedKanji()
  const [open, setOpen] = useState<Item | null>(null)
  const [cityId, setCityId] = useState(
    () => view.cities.find((city) => city.unlocked && city.available)?.meta.id ?? cities[0]?.id,
  )

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const wordLevel = (jp: string) => srs.kanji?.[kanjiWordId(jp)]?.lvl ?? 0
  const upcoming = nextKanjiToLearn(itemsById, srs.items, reached)
  const next = new Set(upcoming.map((item) => item.id))
  const learned = kanji.filter((item) => level(item.id) > 0).length
  const cityShelves = shelves.filter((shelf) => shelf.city === cityId)
  const cityKanji = cityShelves.flatMap((shelf) => shelf.kanji)
  const cityStamped = cityKanji.filter((item) => level(item.id) > 0).length
  const cityOpen = cityKanji.some((item) => reached.has(item.id))
  const openLevel = open ? level(open.id) : 0
  const words = open?.words ?? []
  const signs = open ? signsOf(open) : []

  const tap = (item: Item) => {
    audioService.play(item.words?.[0]?.kana ?? item.audioText)
    setOpen(item)
  }

  const stateOf = (item: Item) =>
    level(item.id) > 0
      ? 'stamped'
      : next.has(item.id)
        ? 'next'
        : reached.has(item.id)
          ? 'open'
          : 'locked'

  return (
    <>
      <div className={styles.kanjiHead}>
        <h1 className={page.title}>{t.kana.kanjiTitle}</h1>
        <span className={styles.stamped}>{t.kana.stamped(cityStamped, cityKanji.length)}</span>
      </div>

      <div className={styles.cityTabs} role="group" aria-label={t.kana.kanjiTitle}>
        {view.cities
          .filter((city) => shelves.some((shelf) => shelf.city === city.meta.id))
          .map((city, index) => {
            const locked = !city.unlocked
            return (
              <button
                key={city.meta.id}
                type="button"
                className={styles.cityTab}
                aria-pressed={city.meta.id === cityId}
                aria-label={locked ? t.kana.cityLocked(city.meta.name) : undefined}
                disabled={locked}
                onClick={() => setCityId(city.meta.id)}
              >
                {locked && <Icon name="lock" size={16} />}
                {t.kana.cityTab(index + 1, city.meta.name)}
              </button>
            )
          })}
      </div>

      {/* Belum ada kanji yang terbuka: beri tahu cara membukanya, karena semua petak masih abu-abu. */}
      {!cityOpen && cityShelves[0] && (
        <div className={styles.kanjiStart}>
          <Icon name="lock" size={22} className={styles.kanjiStartIcon} />
          <span className={page.grow}>{t.kana.kanjiStart(cityShelves[0].unitCode)}</span>
          <Button
            variant="secondary"
            className={styles.kanjiStartButton}
            onClick={() => navigate('/belajar')}
          >
            {t.kana.kanjiStartButton}
          </Button>
        </div>
      )}

      {cityShelves.map((shelf, index) => {
        const stampedHere = shelf.kanji.filter((item) => level(item.id) > 0).length
        const shelfOpen = shelf.kanji.some((item) => reached.has(item.id))
        return (
          <Fragment key={`${shelf.city}-${shelf.id}`}>
            <section className={cx(styles.shelf, !shelfOpen && styles.shelfLocked)}>
              <div className={styles.shelfHead}>
                <h2 className={styles.shelfTitle}>{t.kana.shelves[shelf.id]}</h2>
                <span className={styles.shelfCount}>
                  {stampedHere} / {shelf.kanji.length}
                  {!shelfOpen && ` · ${t.kana.shelfLocked(shelf.unitCode)}`}
                </span>
              </div>
              {shelfOpen && (
                <ProgressBar
                  value={stampedHere / shelf.kanji.length}
                  tone="success"
                  label={t.kana.shelves[shelf.id]}
                />
              )}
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
                      <Jp className={styles.tileGlyph}>{item.jp}</Jp>
                      {state === 'stamped' && (
                        <Paw size={22} filled={level(item.id) - 1} className={styles.tilePaw} />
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

      {/* Satu baris ramping: tombol belajar hanya ada kalau masih ada kanji yang terbuka, Latihan kalau sudah ada
          yang dipelajari. Kalau dua-duanya tidak ada, barisnya tidak tampil. */}
      {(upcoming.length > 0 || learned > 0) && (
        <div className={styles.learnBar}>
          {upcoming.length > 0 && (
            <Button
              className={cx(styles.slimButton, styles.learnMain)}
              onClick={() => navigate('/pelajari-kana/kanji')}
            >
              {t.kana.learnNextKanji(upcoming.length)}
            </Button>
          )}
          {learned > 0 && (
            <Button
              variant="secondary"
              className={cx(styles.slimButton, upcoming.length === 0 && styles.learnMain)}
              onClick={() => navigate('/latihan-kana/kanji')}
            >
              {t.kana.practiceTitle}
            </Button>
          )}
        </div>
      )}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)}>
        {open && (
          <div className={styles.sheet}>
            <div className={styles.sheetHero}>
              <Jp className={styles.sheetKana}>{open.jp}</Jp>
              <span className={styles.sheetText}>
                <span className={styles.sheetMeaning}>{open.meaning}</span>
                <span className={styles.sheetLevel}>
                  {openLevel > 0 && (
                    <Paw size={20} filled={openLevel - 1} className={styles.cellPaw} />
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
                      <Paw
                        size={18}
                        filled={wordLevel(word.jp) - 1}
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
                      <Jp className={styles.signChipText}>{sign.jp}</Jp>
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
