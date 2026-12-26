import { usePracticeMarks, useWriteMarks } from '@/hooks/usePracticeMarks'
import { Mastery } from '@/components/ui/Mastery'
import { useEffect, useState } from 'react'
import page from '@/components/app/Page.module.css'
import { CollectionPicker } from '@/components/app/CollectionPicker'
import { CollectionProgress } from '@/components/app/CollectionProgress'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import { PickGrid } from '@/components/app/PickGrid'
import { DrillTile } from '@/components/app/DrillTile'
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
import { itemSound } from '@/domain/itemSound'
import { kanjiGlyphReading } from '@/domain/kanjiGlyph'
import {
  availableKanji,
  isKanjiReleased,
  kanjiOpener,
  kanjiPawId,
  visibleCitySigns,
} from '@/domain/kanjiAvailability'
import { MASTERED_LEVEL } from '@/domain/srs'
import { cx } from '@/lib/cx'
import { usePaidLock } from '@/hooks/useAccess'
import { useCourseView } from '@/hooks/useCourseView'
import { useCollectionCity } from '@/hooks/useCollectionCity'
import { AidContext, PLACEMENT_AID, useKanjiLearned } from '@/hooks/useReadingAid'
import { useAdmin, useLearnedView } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useGuestGate } from '@/hooks/useGuestGate'
import { audioService } from '@/services'
import { citySigns, course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import { MemoryHint } from '@/components/exercises/MemoryHint'
import { preloadLetters, whenLettersReady } from '@/hooks/useMemory'
import { DrillActions } from '@/components/app/DrillActions'
import { ExampleSwitch, LetterWrite } from './LetterWrite'
import styles from './KanaTable.module.css'

const kanji = kanjiOrder(itemsById)
const shelves = kanjiLibrary(kanji)
const previewKobe = shelves.some((shelf) => shelf.id === 'kobe')

/** Bunyi kanji sama dengan bacaan yang tampil di atas hurufnya. */
function playKanji(item: Item) {
  const { text, speaker } = itemSound(item)
  audioService.play(text, speaker && { speaker })
}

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

const pawKey = (paw: number | string | undefined) => `paw-${String(paw ?? '').padStart(2, '0')}`

/** Tab Huruf bagian Kanji: kanji dari Tahap 2 dan seterusnya, dilatih di dalam kata, belajar 2 per sesi. */
export function KanjiBoard() {
  const isKanjiLearned = useKanjiLearned()
  const { blocked: guestBlocked, go, prompt: guestPrompt } = useGuestGate()
  const { srs, progress } = useLearnedView()
  const view = useCourseView()
  const admin = useAdmin()
  const [open, setOpenKanji] = useState<Item | null>(null)
  const [writing, setWriting] = useState(false)
  const [writeGuided, setWriteGuided] = useState(true)
  const [allWords, setAllWords] = useState(false)
  const [picking, setPicking] = useState<'write' | 'relearn' | null>(null)
  const [writePaw, setWritePaw] = useState<string | null>(null)
  useEffect(() => preloadLetters('kanji'), [])
  const setOpen = (item: Item | null) => {
    setOpenKanji(item)
    setWriting(false)
    setAllWords(false)
  }

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const wordLevel = (jp: string) => srs.kanji?.[kanjiWordId(jp)]?.lvl ?? 0
  const { canBrowse } = usePaidLock()
  const isOpen = kanjiOpener(srs.items, canBrowse)
  const available = availableKanji(
    kanji,
    course,
    progress,
    [view.currentUnitId, view.currentLessonId],
    admin,
    isOpen,
  )
  const upcoming = nextKanjiToLearn(itemsById, srs.items, available)
  const next = new Set(upcoming.map((item) => item.id))
  const learnedKanji = kanji.filter((item) => isKanjiReleased(item, admin) && level(item.id) > 0)
  const learned = learnedKanji.length
  const canConfusable = kanjiConfusableAvailable(itemsById, srs.items, admin)
  const canFlash = kanjiFlashAvailable(itemsById, srs.items)
  const stampedCities = new Set(
    shelves.filter((shelf) => shelf.kanji.some((item) => level(item.id) > 0)).map(({ id }) => id),
  )
  const { value, city, upcomingLevel, picker } = useCollectionCity({
    previewKobe,
    stampedCities,
  })
  const shelf = shelves.find((entry) => entry.id === value)
  const stamped = shelf?.kanji.filter((item) => level(item.id) > 0).length ?? 0
  const total = shelf?.kanji.length ?? 0
  const openLevel = open ? level(open.id) : 0
  const words = open?.words ?? []
  // Papan yang sama bisa muncul di beberapa kota; di lembar detail cukup sekali per kata.
  const releasedSigns = open ? visibleCitySigns(citySigns, itemsById, admin) : []
  const signs = open
    ? releasedSigns.filter(
        (sign, index) =>
          sign.kanji.includes(open.id) &&
          releasedSigns.findIndex((other) => other.jp === sign.jp) === index,
      )
    : []

  const writePaws = (shelf?.paws ?? [])
    .map((paw) => ({ paw: paw.paw, kanji: paw.kanji.filter((item) => level(item.id) > 0) }))
    .filter((group) => group.kanji.length > 0)
  // Kanji lama tanpa Paw tetap bisa ditulis lewat Tulis semua, tapi tidak punya kotak sendiri.
  const pawGroups = writePaws.filter((group) => group.paw !== undefined)
  const toWrite = writePaws.find((group) => String(group.paw) === writePaw)?.kanji ?? learnedKanji
  const writeDone = usePracticeMarks('write')
  const relearnDone = usePracticeMarks('kanji')
  const markWritten = useWriteMarks(
    writePaws.map((group) => ({
      id: pawKey(group.paw),
      letters: group.kanji.map((item) => item.id),
    })),
  )
  const nextToWrite = (item: Item) => {
    const from = kanji.indexOf(item)
    return (
      toWrite.find((entry) => kanji.indexOf(entry) > from) ??
      toWrite.find((entry) => entry !== item)
    )
  }
  const writeNext = open ? nextToWrite(open) : undefined
  const { user } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  const pick = (kind: 'write' | 'relearn') => {
    if (guestBlocked) go('/kana', { state: { script: 'kanji' } })
    // Satu kelompok saja tidak perlu dipilih: langsung menulis.
    else if (kind === 'write' && pawGroups.length < 2) startWriting(null)
    else setPicking(kind)
  }
  const startWriting = (paw: string | null) => {
    const first =
      writePaws.find((group) => paw === null || String(group.paw) === paw)?.kanji[0] ??
      learnedKanji[0]
    if (!first) return
    setPicking(null)
    setWritePaw(paw)
    if (autoAudio) playKanji(first)
    setOpenKanji(first)
    setWriteGuided(false)
    setWriting(true)
  }

  const tap = (item: Item) => {
    if (!isOpen(item)) {
      go(`/pelajaran/${kanjiPawId(item)}`)
      return
    }
    playKanji(item)
    whenLettersReady('kanji', () => setOpen(item))
  }

  const wordRow = (word: KanjiWord) => (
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
  )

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
        <h2 className="sr-only">{t.kana.kanjiTitle}</h2>
        <CollectionPicker {...picker} />
        {!upcomingLevel && (
          <>
            <CollectionProgress
              city={city?.name ?? value}
              level={city?.jlptLevel}
              count={stamped}
              total={total}
              label={t.kana.stamped(stamped, total)}
            />
            <DrillActions
              main={
                upcoming.length > 0 && (
                  <Button block onClick={() => go('/pelajari-kana/kanji')}>
                    {t.kana.learnNextKanji(upcoming.length)}
                  </Button>
                )
              }
              drills={
                <>
                  {stamped > 0 && (
                    <DrillTile
                      icon="cards"
                      title={t.kana.drillKanji}
                      onClick={() => go(`/latihan-kana/kanji?kota=${value}`)}
                    />
                  )}
                  {stamped > 0 && (
                    <DrillTile
                      icon="eyeOff"
                      title={t.kana.drillBare}
                      onClick={() => go(`/latihan-kana/kanji?kota=${value}&bantuan=0`)}
                    />
                  )}
                  {pawGroups.length > 0 && (
                    <DrillTile
                      icon="review"
                      title={t.kana.relearn}
                      onClick={() => pick('relearn')}
                    />
                  )}
                  {learned > 0 && (
                    <DrillTile
                      icon="pencil"
                      title={t.kana.writeDrill}
                      onClick={() => pick('write')}
                    />
                  )}
                  <DrillTile
                    icon="shuffle"
                    title={t.kana.kanjiConfusableTitle}
                    locked={canConfusable ? undefined : t.kana.kanjiConfusableLocked}
                    onClick={() => go('/latihan-kana/kanji/mirip')}
                  />
                  <DrillTile
                    icon="bolt"
                    title={t.kana.flashTitle}
                    wide={learned > 0 && pawGroups.length === 0}
                    locked={canFlash ? undefined : t.kana.kanjiFlashLocked}
                    onClick={() => go('/kana/kilat/kanji')}
                  />
                </>
              }
            />
          </>
        )}
      </section>

      {!upcomingLevel && shelf && (
        <div className={styles.section}>
          {shelf.paws.map((paw) => (
            <div key={paw.paw ?? 'later'} className={styles.section}>
              {paw.paw !== undefined && (
                <h2 className={cx(page.micro, styles.pawHeading)}>
                  {t.kana.paw(paw.paw)}
                  {!paw.kanji.some(isOpen) && <Icon name="lock" size={16} />}
                </h2>
              )}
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
                        (isOpen(item) && item.meaning) || '',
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

      <BottomSheet
        open={open !== null}
        ariaLabel={open ? open.jp : t.kana.kanjiTitle}
        corner={
          open && writing ? <ExampleSwitch on={writeGuided} onChange={setWriteGuided} /> : undefined
        }
        onClose={() => setOpen(null)}
        footer={
          open && !writing && allWords ? (
            <Button block variant="secondary" onClick={() => setAllWords(false)}>
              {t.kana.writeBack}
            </Button>
          ) : undefined
        }
      >
        {open && writing && (
          <LetterWrite
            key={`${open.id}:${writeGuided}`}
            id={open.id}
            letter={open.jp}
            label={open.meaning ?? ''}
            guided={writeGuided}
            onWritten={() => markWritten(open.id)}
            onClose={() => setWriting(false)}
            onNext={
              writeNext &&
              (() => {
                if (autoAudio) playKanji(writeNext)
                setOpenKanji(writeNext)
              })
            }
          />
        )}
        {open && !writing && !allWords && (
          <div className={cx(styles.sheet, styles.sheetKanji)}>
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
              <ListenButton
                text={itemSound(open).text}
                options={itemSound(open)}
                label={`${t.common.listen} ${open.jp}`}
              />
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
            <MemoryHint type="kanji" letter={open.jp} />
            {words[0] && (
              <div className={styles.example}>
                <span className={page.micro}>{t.teach.usedIn}</span>
                {wordRow(words[0])}
              </div>
            )}
            <div className={styles.sheetActions}>
              <Button
                block
                variant="secondary"
                icon={<Icon name="pencil" size={22} />}
                onClick={() => {
                  if (guestBlocked) {
                    setOpen(null)
                    go('/kana', { state: { script: 'kanji' } })
                    return
                  }
                  setWritePaw(null)
                  setWriteGuided(true)
                  setWriting(true)
                }}
              >
                {t.kana.tryWrite}
              </Button>
              {(words.length > 1 || signs.length > 0) && (
                <Button block variant="secondary" onClick={() => setAllWords(true)}>
                  {t.kana.moreWords}
                </Button>
              )}
            </div>
          </div>
        )}
        {open && !writing && allWords && (
          <div className={styles.sheet}>
            <div className={styles.example}>
              <span className={page.micro}>{t.teach.usedIn}</span>
              <div className={styles.wordList}>{words.map(wordRow)}</div>
            </div>
            {signs.length > 0 && (
              <div className={styles.example}>
                <span className={page.micro}>{t.kana.inTown}</span>
                <ul className={styles.wordList}>
                  {signs.map((sign) => (
                    <li key={sign.jp} className={styles.exampleRow}>
                      <WithReading word={sign} />
                      <span className={page.grow}>{sign.meaning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
      <BottomSheet
        open={picking !== null}
        onClose={() => setPicking(null)}
        title={picking === 'relearn' ? t.kana.relearnPick : t.kana.writePick}
        footer={
          picking === 'write' && (
            <Button block onClick={() => startWriting(null)}>
              {t.kana.writeAll}
            </Button>
          )
        }
      >
        <PickGrid
          jp
          columns={4}
          cells={pawGroups.map((group) => ({
            id: String(group.paw),
            text: group.kanji[0]!.jp,
            note: `Paw ${group.paw}`,
            done: (picking === 'relearn' ? relearnDone : writeDone)(pawKey(group.paw)),
          }))}
          onPick={(paw) =>
            picking === 'write' ? startWriting(paw) : go(`/pelajari-kana/kanji?paw=${pawKey(paw)}`)
          }
        />
      </BottomSheet>
      {guestPrompt}
    </AidContext>
  )
}
