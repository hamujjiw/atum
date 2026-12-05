import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { CollectionProgress } from '@/components/app/CollectionProgress'
import page from '@/components/app/Page.module.css'
import { CollectionPicker } from '@/components/app/CollectionPicker'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import { ReadingWord } from '@/components/exercises/HintText'
import { exerciseSpelling, learnedKanjiOf } from '@/domain/exerciseDisplay'
import { flashAvailable } from '@/domain/flash'
import { pawWordCount, visiblePawWordSections, type PawWord } from '@/domain/pawWords'
import { MASTERED_LEVEL } from '@/domain/srs'
import { wordConfusableAvailable } from '@/domain/wordSession'
import { useActiveSrs } from '@/hooks/useActiveSrs'
import { useAppState } from '@/hooks/useAppState'
import { useCollectionCity } from '@/hooks/useCollectionCity'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { itemsById } from '@/services/local/contentService'
import { localeService } from '@/services/local/localeService'
import { TabHost } from '@/components/app/TabHost'
import { t } from '@/strings'
import { wordItem, wordItems } from './words'
import styles from './Words.module.css'

const DOTS = MASTERED_LEVEL - 1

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
  const navigate = useNavigate()
  const { srs, progress } = useAppState()
  const [open, setOpen] = useState<PawWord | null>(null)
  const [showAll, setShowAll] = useState(false)

  const record = (id: string) => srs.items[id]
  const introduced = (id: string) => Boolean(srs.items[id])
  const learnedKanji = useMemo(() => learnedKanjiOf(srs.items), [srs.items])
  const {
    open: openCities,
    value,
    city,
    picker,
  } = useCollectionCity({ onCityChange: () => setShowAll(false) })
  const { shown, hidden } = visiblePawWordSections(progress, introduced, value, showAll)
  const { introduced: learned, total } = pawWordCount(new Set([value]), srs.items)
  const collected = pawWordCount(openCities, srs.items).introduced
  const activeSrs = useActiveSrs()
  const canConfusable = useMemo(
    () => wordConfusableAvailable(srs.items, Object.values(wordItems)),
    [srs.items],
  )
  const canFlash = useMemo(() => flashAvailable(activeSrs.items, itemsById), [activeSrs.items])

  // Kata yang tampil diunduh suaranya lebih awal; tanpa ini setiap ketukan menunggu klipnya diambil dulu.
  const shownKey = shown.map((section) => section.pawId).join()
  useEffect(() => {
    audioService.preload(shown.flatMap((section) => section.words.map((word) => word.jp)))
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
    audioService.play(word.jp)
    setOpen(word)
  }
  const openItem = open ? wordItem(open) : null
  const openLevel = open ? (record(open.id)?.lvl ?? 0) : 0

  return (
    <main className={page.page}>
      <section className={styles.hero}>
        <h1 className={page.title}>{t.words.heading}</h1>
        <CollectionPicker {...picker} />
        <CollectionProgress
          city={city?.name ?? value}
          level={city?.jlptLevel}
          count={learned}
          total={total}
          label={t.words.count(learned, total)}
        />
        {collected > 0 && (
          <Button block onClick={() => navigate('/latihan-kata')}>
            {t.words.practice}
          </Button>
        )}
        <div className={styles.drillRow}>
          {canConfusable ? (
            <Button block variant="secondary" onClick={() => navigate('/latihan-kata/mirip')}>
              {t.words.confusableTitle}
            </Button>
          ) : (
            <Button
              block
              variant="secondary"
              disabled
              className={styles.drillLocked}
              aria-label={`${t.words.confusableTitle}, ${t.words.confusableLocked}`}
            >
              <span className={styles.drillTitle}>
                <Icon name="lock" size={14} />
                {t.words.confusableTitle}
              </span>
              <span className={styles.drillHint}>{t.words.confusableLocked}</span>
            </Button>
          )}
          {canFlash ? (
            <Button
              block
              variant="secondary"
              onClick={() => navigate('/ulangan/kilat', { state: { from: '/kata' } })}
            >
              {t.kana.flashTitle}
            </Button>
          ) : (
            <Button
              block
              variant="secondary"
              disabled
              className={styles.drillLocked}
              aria-label={`${t.kana.flashTitle}, ${t.words.flashLocked}`}
            >
              <span className={styles.drillTitle}>
                <Icon name="lock" size={14} />
                {t.kana.flashTitle}
              </span>
              <span className={styles.drillHint}>{t.words.flashLocked}</span>
            </Button>
          )}
        </div>
      </section>
      <TabHost tab="kata" lines={[t.hosts.words(collected)]} />

      {shown.map((section) => {
        const title = section.title ? section.title[localeService.locale] : t.paw01.title
        return (
          <section key={section.pawId} className={styles.section}>
            <h2 className={page.sectionLabel}>{t.words.section(section.number, title)}</h2>
            <div className={styles.grid}>
              {section.words.map((word) => {
                const item = record(word.id)
                const level = item?.lvl ?? 0
                const emoji = wordItem(word).emoji
                const text = spelling(word)
                return (
                  <button
                    key={word.id}
                    type="button"
                    className={cx(
                      styles.cell,
                      !item && styles.cellNew,
                      level >= MASTERED_LEVEL && styles.cellMastered,
                    )}
                    aria-label={t.words.cellLabel(text, meaning(word), status(word))}
                    onClick={() => tap(word)}
                  >
                    {emoji ? (
                      <span className={styles.emoji} aria-hidden="true">
                        {emoji}
                      </span>
                    ) : (
                      <span className={styles.meaning} aria-hidden="true">
                        {meaning(word)}
                      </span>
                    )}
                    <Jp className={cx(styles.word, text.length > 6 && styles.wordLong)}>
                      <ReadingWord text={text} kana={word.jp} />
                    </Jp>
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

      <BottomSheet open={open !== null} onClose={() => setOpen(null)}>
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
            <Button variant="secondary" onClick={() => audioService.play(open.jp)}>
              <Icon name="volume" size={20} />
              {t.common.listen}
            </Button>
          </div>
        )}
      </BottomSheet>
    </main>
  )
}
