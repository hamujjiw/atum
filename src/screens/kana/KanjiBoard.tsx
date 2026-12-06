import { Mastery } from '@/components/ui/Mastery'
import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { CollectionProgress } from '@/components/app/CollectionProgress'
import page from '@/components/app/Page.module.css'
import { CollectionPicker } from '@/components/app/CollectionPicker'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import type { Item, KanjiWord } from '@/domain/content'
import { ReadingWord } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import {
  kanjiConfusableAvailable,
  kanjiFlashAvailable,
  kanjiOrder,
  kanjiWordId,
  nextKanjiToLearn,
} from '@/domain/kanjiSession'
import { kanjiLibrary } from '@/domain/kanjiShelves'
import { kanjiGlyphReading } from '@/domain/kanjiGlyph'
import { availableKanji } from '@/domain/kanjiAvailability'
import { MASTERED_LEVEL } from '@/domain/srs'
import { cx } from '@/lib/cx'
import { useCourseView } from '@/hooks/useCourseView'
import { useCollectionCity } from '@/hooks/useCollectionCity'
import { AidContext, PLACEMENT_AID, useKanjiLearned } from '@/hooks/useReadingAid'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { audioService } from '@/services'
import { citySigns, course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import { KanjiWrite } from './KanjiWrite'
import styles from './KanaTable.module.css'

const kanji = kanjiOrder(itemsById)
const shelves = kanjiLibrary(kanji)
const previewKobe = shelves.some((shelf) => shelf.id === 'kobe')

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
  const isKanjiLearned = useKanjiLearned()
  const navigate = useNavigate()
  const { srs, progress } = useAppState()
  const view = useCourseView()
  const admin = useAdmin()
  const [open, setOpenKanji] = useState<Item | null>(null)
  const [writing, setWriting] = useState(false)
  const setOpen = (item: Item | null) => {
    setOpenKanji(item)
    setWriting(false)
  }

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const wordLevel = (jp: string) => srs.kanji?.[kanjiWordId(jp)]?.lvl ?? 0
  const available = availableKanji(
    kanji,
    course,
    progress,
    [view.currentUnitId, view.currentLessonId],
    admin,
  )
  const upcoming = nextKanjiToLearn(itemsById, srs.items, available)
  const next = new Set(upcoming.map((item) => item.id))
  const learned = kanji.filter((item) => level(item.id) > 0).length
  const canConfusable = kanjiConfusableAvailable(itemsById, available)
  const canFlash = kanjiFlashAvailable(itemsById, srs.items)
  const stampedCities = new Set(
    shelves.filter((shelf) => shelf.kanji.some((item) => level(item.id) > 0)).map(({ id }) => id),
  )
  const { value, city, picker } = useCollectionCity({ previewKobe, stampedCities })
  const shelf = shelves.find((entry) => entry.id === value)
  const stamped = shelf?.kanji.filter((item) => level(item.id) > 0).length ?? 0
  const total = shelf?.kanji.length ?? 0
  const openLevel = open ? level(open.id) : 0
  const words = open?.words ?? []
  const signs = open ? citySigns.filter((sign) => sign.kanji.includes(open.id)) : []

  const tap = (item: Item) => {
    audioService.play(item.words?.[0]?.kana ?? item.audioText)
    setOpen(item)
  }

  const stateOf = (item: Item) =>
    level(item.id) > 0
      ? 'stamped'
      : !available.has(item.id)
        ? 'locked'
        : next.has(item.id)
          ? 'next'
          : 'open'

  return (
    <AidContext value={PLACEMENT_AID}>
      <section className={styles.hero}>
        <h1 className="sr-only">{t.kana.kanjiTitle}</h1>
        <CollectionPicker {...picker} />
        <CollectionProgress
          city={city?.name ?? value}
          level={city?.jlptLevel}
          count={stamped}
          total={total}
          label={t.kana.stamped(stamped, total)}
        />
        {upcoming.length > 0 && (
          <Button block onClick={() => navigate('/pelajari-kana/kanji')}>
            {t.kana.learnNextKanji(upcoming.length)}
          </Button>
        )}
        {upcoming.length === 0 && learned > 0 && (
          <Button block onClick={() => navigate('/latihan-kana/kanji')}>
            {t.kana.practiceTitle}
          </Button>
        )}
        <div className={styles.drillRow}>
          {upcoming.length > 0 && learned > 0 && (
            <Button block variant="secondary" onClick={() => navigate('/latihan-kana/kanji')}>
              {t.kana.practiceTitle}
            </Button>
          )}
          {canConfusable ? (
            <Button block variant="secondary" onClick={() => navigate('/latihan-kana/kanji/mirip')}>
              {t.kana.kanjiConfusableTitle}
            </Button>
          ) : (
            <Button
              block
              variant="secondary"
              disabled
              className={styles.drillLocked}
              aria-label={`${t.kana.kanjiConfusableTitle}, ${t.kana.kanjiConfusableLocked}`}
            >
              <span className={styles.drillTitle}>
                <Icon name="lock" size={14} />
                {t.kana.kanjiConfusableTitle}
              </span>
              <span className={styles.drillHint}>{t.kana.kanjiConfusableLocked}</span>
            </Button>
          )}
          {canFlash ? (
            <Button block variant="secondary" onClick={() => navigate('/kana/kilat/kanji')}>
              {t.kana.flashTitle}
            </Button>
          ) : (
            <Button
              block
              variant="secondary"
              disabled
              className={styles.drillLocked}
              aria-label={`${t.kana.flashTitle}, ${t.kana.kanjiFlashLocked}`}
            >
              <span className={styles.drillTitle}>
                <Icon name="lock" size={14} />
                {t.kana.flashTitle}
              </span>
              <span className={styles.drillHint}>{t.kana.kanjiFlashLocked}</span>
            </Button>
          )}
        </div>
      </section>

      {host}

      {shelf && (
        <div className={styles.section}>
          {shelf.paws.map((paw) => (
            <div key={paw.paw ?? 'later'} className={styles.section}>
              {paw.paw !== undefined && <h2 className={page.micro}>{t.kana.paw(paw.paw)}</h2>}
              <div className={styles.grid}>
                {paw.kanji.map((item) => {
                  const state = stateOf(item)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={cx(
                        styles.cell,
                        level(item.id) === 0 && styles.cellNew,
                        level(item.id) >= MASTERED_LEVEL && styles.cellMastered,
                      )}
                      data-state={state}
                      aria-label={t.kana.cellLabel(
                        item.jp,
                        item.meaning ?? '',
                        levelText(level(item.id)),
                      )}
                      onClick={() => tap(item)}
                    >
                      <Jp glyph className={styles.kana}>
                        {isKanjiLearned(item.jp) ? (
                          item.jp
                        ) : (
                          <ReadingWord text={item.jp} kana={kanjiGlyphReading(item)} />
                        )}
                      </Jp>
                      {state === 'stamped' && (
                        <Mastery level={level(item.id)} size={18} className={styles.cellPaw} />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)}>
        {open && writing && <KanjiWrite kanji={open} onClose={() => setWriting(false)} />}
        {open && !writing && (
          <div className={styles.sheet}>
            <div className={styles.sheetHero}>
              <div className={styles.sheetPlay}>
                <Jp glyph className={styles.sheetKana}>
                  {isKanjiLearned(open.jp) ? (
                    open.jp
                  ) : (
                    <ReadingWord text={open.jp} kana={kanjiGlyphReading(open)} />
                  )}
                </Jp>
              </div>
              <ListenButton text={open.audioText} label={`${t.common.listen} ${open.jp}`} />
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
            <Button
              block
              variant="secondary"
              icon={<Icon name="pencil" size={22} />}
              onClick={() => setWriting(true)}
            >
              {t.kana.tryWrite}
            </Button>
            {words.length > 0 && (
              <div className={styles.example}>
                <span className={page.micro}>{t.teach.usedIn}</span>
                {words.map((word) => (
                  <div key={word.jp} className={styles.exampleRow}>
                    <WithReading word={word} />
                    <span className={page.grow}>
                      <span>{word.meaning}</span>
                    </span>
                    {wordLevel(word.jp) > 0 && (
                      <Mastery
                        level={wordLevel(word.jp)}
                        size={18}
                        className={styles.cellPaw}
                        label={levelText(wordLevel(word.jp))}
                      />
                    )}
                    <ListenButton text={word.kana} label={`${t.common.listen} ${word.kana}`} />
                  </div>
                ))}
              </div>
            )}
            {signs.length > 0 && (
              <div className={styles.example}>
                <span className={page.micro}>{t.kana.inTown}</span>
                <ul className={styles.signList}>
                  {signs.map((sign) => (
                    <li key={sign.jp} className={styles.signChip}>
                      <WithReading word={sign} />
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
    </AidContext>
  )
}
