import { usePracticeMarks } from '@/hooks/usePracticeMarks'
import { useEffect, useMemo, useState } from 'react'
import { CollectionProgress } from '@/components/app/CollectionProgress'
import page from '@/components/app/Page.module.css'
import { CollectionPicker } from '@/components/app/CollectionPicker'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import { ReadingWord } from '@/components/exercises/HintText'
import { exerciseSpelling, learnedKanjiOf } from '@/domain/exerciseDisplay'
import { flashAvailable } from '@/domain/flash'
import { hasKanji } from '@/domain/hints'
import { canAccessKotobaN3 } from '@/domain/kotobaN3Gate'
import { KOTOBA_N3_TOTAL, countLearnedKotobaN3 } from '@/domain/kotobaN3'
import {
  pawWordCount,
  pawWordSections,
  visiblePawWordSections,
  type PawWord,
} from '@/domain/pawWords'
import { MASTERED_LEVEL } from '@/domain/srs'
import { isOneMora, moraLetter } from '@/domain/voice'
import { wordConfusableAvailable } from '@/domain/wordSession'
import { usePaidLock } from '@/hooks/useAccess'
import { useGuestGate } from '@/hooks/useGuestGate'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useLearnedView } from '@/hooks/useAdmin'
import { useCollectionCity } from '@/hooks/useCollectionCity'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { itemsById } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { t } from '@/strings'
import { wordItem, wordItems } from './words'
import { DrillActions } from '@/components/app/DrillActions'
import { PickGrid } from '@/components/app/PickGrid'
import { DrillTile } from '@/components/app/DrillTile'
import styles from './Words.module.css'

const DOTS = MASTERED_LEVEL - 1
const allWordItems = Object.values(wordItems)

const wordAudio = (word: PawWord) =>
  word.spellings?.some(hasKanji) && isOneMora(word.jp) && moraLetter(word.jp, true) !== word.jp
    ? { text: word.jp, speaker: 'kana' as const }
    : { text: word.jp }

/** Level kata: titik yang terisi sampai dikuasai, lalu bintang emas. */
function Level({ level }: { level: number }) {
  if (level >= MASTERED_LEVEL)
    return <Icon name="star" size={16} strokeWidth={2.6} className={styles.star} />
  return (
    <span className={styles.dots} aria-hidden="true">
      {Array.from({ length: DOTS }, (_, index) => (
        <span key={index} className={cx(styles.dot, index < level && styles.dotOn)} />
      ))}
    </span>
  )
}

/**
 * Tab Kata: kata yang dikenalkan di Paw, per kota lalu per Paw. Progresnya progres SRS yang sama dengan peta; kata
 * baru hanya dikenalkan di peta, jadi kata Paw yang belum dikenalkan tampil samar.
 */
export function WordBoard() {
  const { go, prompt: guestPrompt } = useGuestGate()
  const { srs, progress } = useLearnedView()
  const [open, setOpen] = useState<PawWord | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [picking, setPicking] = useState(false)

  const record = (id: string) => srs.items[id]
  const introduced = (id: string) => Boolean(srs.items[id])
  const learnedKanji = useMemo(() => learnedKanjiOf(srs.items), [srs.items])
  const learnedCities = useMemo(() => {
    const cities = new Set<string>()
    for (const section of pawWordSections) {
      if (section.words.some((word) => Boolean(srs.items[word.id]))) cities.add(section.city)
    }
    return cities
  }, [srs.items])
  const {
    open: openCities,
    value,
    city,
    upcomingLevel,
    picker,
  } = useCollectionCity({ learnedCities, onCityChange: () => setShowAll(false) })
  const { canBrowse } = usePaidLock()
  const { shown, hidden, paid } = visiblePawWordSections(
    progress,
    introduced,
    value,
    showAll,
    canBrowse,
  )
  const { introduced: learned, total } = pawWordCount(new Set([value]), srs.items)
  const activeSrs = useActiveSrs(true)
  const wordsDone = usePracticeMarks('words')
  const practiced = pawWordSections.filter(
    (section) =>
      section.city === value && section.words.some((word) => Boolean(activeSrs.items[word.id])),
  )
  const canPractice = pawWordCount(openCities, activeSrs.items).introduced > 0
  const canConfusable = useMemo(
    () => wordConfusableAvailable(activeSrs.items, allWordItems),
    [activeSrs.items],
  )
  const canFlash = useMemo(() => flashAvailable(activeSrs.items, itemsById), [activeSrs.items])
  const n3Open = canAccessKotobaN3(openCities)
  const n3Learned = useMemo(() => countLearnedKotobaN3(srs.items), [srs.items])

  // Kata yang tampil diunduh suaranya lebih awal; tanpa ini setiap ketukan menunggu klipnya diambil dulu.
  const shownKey = shown.map((section) => section.pawId).join()
  useEffect(() => {
    audioService.preload(shown.flatMap((section) => section.words.map(wordAudio)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownKey])

  const status = (word: PawWord) => {
    const item = record(word.id)
    if (!item) return t.words.notLearned
    return item.lvl > 0 ? t.words.level(item.lvl) : t.words.introduced
  }
  // Ejaan kanji hanya kalau semua kanjinya sudah dipelajari; selain itu kana.
  const spelling = (word: PawWord) => {
    const kanji = word.spellings?.[0]
    return kanji && exerciseSpelling(kanji, word.jp, learnedKanji) === kanji ? kanji : word.jp
  }
  const meaning = (word: PawWord) => word.meaning[localeService.locale]
  const tap = (word: PawWord) => {
    const clip = wordAudio(word)
    audioService.play(clip.text, clip.speaker ? { speaker: clip.speaker } : undefined)
    setOpen(word)
  }
  const openItem = open ? wordItem(open) : null
  const openLevel = open ? (record(open.id)?.lvl ?? 0) : 0

  return (
    <main className={page.page}>
      <section className={styles.hero}>
        <h1 className={page.title}>{t.words.heading}</h1>
        <CollectionPicker {...picker} />
        {!upcomingLevel && (
          <>
            <CollectionProgress
              city={city?.name ?? value}
              level={city?.jlptLevel}
              count={learned}
              total={total}
              label={t.words.count(learned, total)}
            />
            <DrillActions
              label={canPractice ? t.words.moreDrills : undefined}
              main={
                canPractice && (
                  <Button block onClick={() => go('/latihan-kata')}>
                    {t.words.practice}
                  </Button>
                )
              }
              drills={
                <>
                  {practiced.length > 0 && (
                    <DrillTile
                      icon="cards"
                      title={t.words.byPaw}
                      onClick={() => setPicking(true)}
                    />
                  )}
                  <DrillTile
                    icon="shuffle"
                    title={t.words.confusableTitle}
                    locked={canConfusable ? undefined : t.words.confusableLocked}
                    onClick={() => go('/latihan-kata/mirip')}
                  />
                  <DrillTile
                    icon="bolt"
                    wide={practiced.length > 0}
                    title={t.kana.flashTitle}
                    locked={canFlash ? undefined : t.words.flashLocked}
                    onClick={() => go('/ulangan/kilat', { state: { from: '/kata' } })}
                  />
                </>
              }
            />
            {n3Open && city?.jlptLevel === 'N3' && (
              <button type="button" className={styles.n3Card} onClick={() => go('/kata/n3')}>
                <span className={styles.n3Icon} aria-hidden="true">
                  <Icon name="book" size={20} />
                </span>
                <span className={styles.n3Text}>
                  <span className={styles.n3TitleRow}>
                    <span className={styles.n3Title}>{t.words.n3Title}</span>
                    <span className={styles.n3Badge}>{t.words.n3Badge}</span>
                  </span>
                  <span className={styles.n3Sub}>
                    {t.words.n3EntryCount(n3Learned, KOTOBA_N3_TOTAL)}
                  </span>
                </span>
                <Icon name="chevronRight" size={20} className={styles.n3Arrow} />
              </button>
            )}
          </>
        )}
      </section>
      {!upcomingLevel && (
        <>
          {shown.map((section, sectionIndex) => {
            const title = section.title ? section.title[localeService.locale] : t.paw01.title
            return (
              <section key={section.pawId} className={styles.section}>
                <h2 className={page.sectionLabel}>{t.words.section(section.number, title)}</h2>
                <div className={styles.grid}>
                  {section.words.map((word, wordIndex) => {
                    const item = record(word.id)
                    const level = item?.lvl ?? 0
                    const emoji = wordItem(word).emoji
                    const text = spelling(word)
                    return (
                      <button
                        key={word.id}
                        type="button"
                        data-tour={sectionIndex + wordIndex === 0 ? 'word' : undefined}
                        className={cx(
                          styles.cell,
                          !item && styles.cellNew,
                          level >= MASTERED_LEVEL && styles.cellMastered,
                        )}
                        aria-label={t.words.cellLabel(text, meaning(word), status(word))}
                        onClick={() => tap(word)}
                      >
                        {emoji && (
                          <span className={styles.emoji} aria-hidden="true">
                            {emoji}
                          </span>
                        )}
                        <Jp className={cx(styles.word, text.length > 6 && styles.wordLong)}>
                          <ReadingWord text={text} kana={word.jp} />
                        </Jp>
                        <span className={styles.meaning} aria-hidden="true">
                          {meaning(word)}
                        </span>
                        {level > 0 && <Level level={level} />}
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          })}
          {hidden > 0 && (
            <Button variant="secondary" block onClick={() => setShowAll(true)}>
              {t.words.showMore(hidden)}
            </Button>
          )}
          {hidden === 0 && paid.length > 0 && (
            <Button
              variant="secondary"
              block
              icon={<Icon name="lock" size={18} />}
              onClick={() => go(`/pelajaran/${paid[0]}`)}
            >
              {t.words.showMore(paid.length)}
            </Button>
          )}
        </>
      )}

      <BottomSheet
        open={open !== null}
        ariaLabel={open ? open.jp : t.words.heading}
        onClose={() => setOpen(null)}
      >
        {open && openItem && (
          <div className={styles.sheet}>
            {openItem.emoji && (
              <span className={styles.sheetEmoji} aria-hidden="true">
                {openItem.emoji}
              </span>
            )}
            <Jp className={styles.sheetWord}>
              <ReadingWord text={spelling(open)} kana={open.jp} />
            </Jp>
            <span className={styles.sheetMeaning}>{meaning(open)}</span>
            <span className={styles.sheetLevel}>
              {openLevel > 0 && <Level level={openLevel} />}
              {status(open)}
            </span>
            <Button
              variant="secondary"
              icon={<Icon name="volume" size={20} />}
              onClick={() => {
                const clip = wordAudio(open)
                audioService.play(clip.text, clip.speaker ? { speaker: clip.speaker } : undefined)
              }}
            >
              {t.common.listen}
            </Button>
          </div>
        )}
      </BottomSheet>
      <BottomSheet open={picking} onClose={() => setPicking(false)} title={t.words.pickPaw}>
        <PickGrid
          columns={4}
          cells={practiced.map((section) => ({
            id: section.pawId,
            text: String(section.number),
            done: wordsDone(section.pawId),
            label: t.words.section(
              section.number,
              section.title ? section.title[localeService.locale] : t.paw01.title,
            ),
          }))}
          onPick={(paw) => go(`/latihan-kata?paw=${paw}`)}
        />
      </BottomSheet>
      {guestPrompt}
    </main>
  )
}
