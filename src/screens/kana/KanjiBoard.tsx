import { Mastery } from '@/components/ui/Mastery'
import { Fragment, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Jp, ProgressBar } from '@/components/ui'
import type { Item, KanjiWord } from '@/domain/content'
import { ReadingWord } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import { kanjiOrder, kanjiWordId, nextKanjiToLearn } from '@/domain/kanjiSession'
import { kanjiLibrary } from '@/domain/kanjiShelves'
import { availableKanji } from '@/domain/kanjiAvailability'
import { readingLetters } from '@/domain/readingLetters'
import { MASTERED_LEVEL } from '@/domain/srs'
import { cx } from '@/lib/cx'
import { useLearnedKanji } from '@/hooks/useExerciseDisplay'
import { useCourseView } from '@/hooks/useCourseView'
import { AidContext, PLACEMENT_AID } from '@/hooks/useReadingAid'
import { useAppState } from '@/hooks/useAppState'
import { audioService } from '@/services'
import { citySigns, course, itemsById, kanjiReadings } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './KanaTable.module.css'

const kanji = kanjiOrder(itemsById)
const shelves = kanjiLibrary(kanji)
const introductory = kanji.filter((item) => item.jlpt === 'N5')

function levelText(level: number) {
  return level === 0 ? t.kana.notLearned : t.kana.level(level)
}

function WithReading({ word }: { word: KanjiWord }) {
  const learned = useLearnedKanji()
  const parts = readingLetters(
    word.jp,
    new Map([[word.jp, { kana: word.kana, meaning: word.meaning, romaji: '' }]]),
    kanjiReadings,
  ).flatMap((word) => word.units)
  return (
    <Jp className={styles.exampleJp}>
      {parts.map((part, index) => (
        <Fragment key={index}>
          {part.kind === 'kanji' &&
          ![...part.text].every((char) => char === '々' || learned.has(char)) ? (
            <ReadingWord
              text={part.text}
              kana={part.kana ?? word.kana}
              rtClassName={styles.exampleRt}
            />
          ) : (
            part.text
          )}
        </Fragment>
      ))}
    </Jp>
  )
}

/** Tab Huruf bagian Kanji: kanji dari Tahap 2 dan seterusnya, dilatih di dalam kata, belajar 2 per sesi. */
export function KanjiBoard({ host }: { host: ReactNode }) {
  const navigate = useNavigate()
  const { srs, progress } = useAppState()
  const view = useCourseView()
  const [open, setOpen] = useState<Item | null>(null)

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const wordLevel = (jp: string) => srs.kanji?.[kanjiWordId(jp)]?.lvl ?? 0
  const available = availableKanji(kanji, course, progress, [
    view.currentUnitId,
    view.currentLessonId,
  ])
  const upcoming = nextKanjiToLearn(itemsById, srs.items, available)
  const next = new Set(upcoming.map((item) => item.id))
  const learned = kanji.filter((item) => level(item.id) > 0).length
  const introductoryLearned = introductory.filter((item) => level(item.id) > 0).length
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
        <div className={styles.heroProgress}>
          <ProgressBar
            value={introductoryLearned / introductory.length}
            tone="primary"
            label={t.kana.stamped(introductoryLearned, introductory.length)}
          />
          <span className={page.micro} aria-hidden="true">
            {introductoryLearned}/{introductory.length}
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
            variant={upcoming.length > 0 ? 'ghost' : 'primary'}
            onClick={() => navigate('/latihan-kana/kanji')}
          >
            {t.kana.practiceTitle}
          </Button>
        )}
      </section>

      {host}

      {shelves.map((shelf) => {
        const stampedHere = shelf.kanji.filter((item) => level(item.id) > 0).length
        return (
          <section key={shelf.id} className={styles.section}>
            <h2 className={page.sectionLabel}>
              {t.kana.library[shelf.id]}{' '}
              <span className={page.micro}>
                {stampedHere}/{shelf.kanji.length}
              </span>
            </h2>
            <ProgressBar
              value={stampedHere / shelf.kanji.length}
              tone="success"
              label={t.kana.library[shelf.id]}
            />
            {shelf.paws.map((paw) => (
              <div key={paw.paw ?? 'later'} className={styles.section}>
                {paw.paw !== undefined && <h3 className={page.micro}>{t.kana.paw(paw.paw)}</h3>}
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
                          {level(item.id) > 0 ? (
                            item.jp
                          ) : (
                            <ReadingWord text={item.jp} kana={item.audioText} />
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
          </section>
        )
      })}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)}>
        {open && (
          <div className={styles.sheet}>
            <div className={styles.sheetHero}>
              <div className={styles.sheetPlay}>
                <Jp glyph className={styles.sheetKana}>
                  {openLevel > 0 ? open.jp : <ReadingWord text={open.jp} kana={open.audioText} />}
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
