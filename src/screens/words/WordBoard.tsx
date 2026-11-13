import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon, Jp, ProgressBar } from '@/components/ui'
import { citiesOf } from '@/domain/city'
import type { Item } from '@/domain/content'
import { furiganaParts } from '@/domain/hints'
import { MASTERED_LEVEL } from '@/domain/srs'
import { nextWordsToLearn } from '@/domain/wordSession'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { course } from '@/services/local/contentService'
import { TabHost } from '@/components/app/TabHost'
import { t } from '@/strings'
import { sections, wordOrder } from './words'
import styles from './Words.module.css'

const DOTS = MASTERED_LEVEL - 1
const cityOf = (id: string) => citiesOf(course).find((city) => city.id === id)

function levelText(level: number) {
  return level === 0 ? t.words.notLearned : t.words.level(level)
}

/** Kata berkanji diberi furigana dari bacaannya. */
function Word({ item, className }: { item: Item; className?: string }) {
  return (
    <Jp className={className}>
      {furiganaParts(item.jp, item.audioText).map((part, index) =>
        part.reading ? (
          <ruby key={index}>
            {part.text}
            <rt>{part.reading}</rt>
          </ruby>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </Jp>
  )
}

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

/** Tab Kata: koleksi kata benda bergambar per unit dengan progres sendiri, terpisah dari peta. */
export function WordBoard() {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const progress = srs.words ?? {}
  const [open, setOpen] = useState<Item | null>(null)

  const level = (id: string) => progress[id]?.lvl ?? 0
  const upcoming = nextWordsToLearn(wordOrder, progress)
  const learned = wordOrder.filter((item) => level(item.id) > 0).length
  const openLevel = open ? level(open.id) : 0
  // Unit yang masih jauh di depan disembunyikan dulu: sampai unit kata berikutnya yang akan dipelajari.
  const [showAll, setShowAll] = useState(false)
  const nextSection = sections.findIndex((section) =>
    section.words.some((item) => level(item.id) === 0),
  )
  const lastLearned = sections.findLastIndex((section) =>
    section.words.some((item) => level(item.id) > 0),
  )
  const shownCount =
    showAll || nextSection < 0 ? sections.length : Math.max(nextSection, lastLearned) + 1
  const hidden = sections.length - shownCount

  // Kata yang tampil diunduh suaranya lebih awal; tanpa ini setiap ketukan menunggu klipnya diambil dulu.
  useEffect(() => {
    audioService.preload(
      sections
        .slice(0, shownCount)
        .flatMap((section) => section.words.map((item) => item.audioText)),
    )
  }, [shownCount])

  const tap = (item: Item) => {
    audioService.play(item.audioText)
    setOpen(item)
  }

  return (
    <main className={page.page}>
      <section className={styles.hero}>
        <h1 className={page.title}>{t.words.heading}</h1>
        <div className={styles.heroProgress}>
          <ProgressBar
            value={learned / Math.max(1, wordOrder.length)}
            tone="primary"
            label={t.words.count(learned, wordOrder.length)}
          />
          <span className={page.micro}>{t.words.count(learned, wordOrder.length)}</span>
        </div>
        {upcoming.length > 0 && (
          <Button block onClick={() => navigate('/pelajari-kata')}>
            {t.words.learn}
          </Button>
        )}
        {learned > 0 && (
          <Button
            block
            variant={upcoming.length > 0 ? 'secondary' : 'primary'}
            onClick={() => navigate('/latihan-kata')}
          >
            {t.words.practice}
          </Button>
        )}
      </section>
      <TabHost tab="kata" lines={learned > 0 ? [t.hosts.words(learned)] : []} />

      {sections.slice(0, shownCount).map((section, index) => (
        <section key={section.id} className={styles.section}>
          {sections[index - 1]?.city !== section.city && cityOf(section.city) && (
            <h2 className={styles.cityHeading}>
              <Jp>{cityOf(section.city)?.kanji}</Jp>
              {cityOf(section.city)?.name}
            </h2>
          )}
          <h3 className={page.sectionLabel}>{t.words.section(section.code, section.title)}</h3>
          <div className={styles.grid}>
            {section.words.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cx(
                  styles.cell,
                  level(item.id) === 0 && styles.cellNew,
                  level(item.id) >= MASTERED_LEVEL && styles.cellMastered,
                )}
                aria-label={t.words.cellLabel(
                  item.jp,
                  item.meaning ?? '',
                  levelText(level(item.id)),
                )}
                onClick={() => tap(item)}
              >
                <span className={styles.emoji} aria-hidden="true">
                  {item.emoji}
                </span>
                <Word item={item} className={styles.word} />
                {level(item.id) > 0 && <Level level={level(item.id)} />}
              </button>
            ))}
          </div>
        </section>
      ))}
      {hidden > 0 && (
        <Button variant="secondary" block onClick={() => setShowAll(true)}>
          {t.words.showMore(hidden)}
        </Button>
      )}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)}>
        {open && (
          <div className={styles.sheet}>
            <span className={styles.sheetEmoji} aria-hidden="true">
              {open.emoji}
            </span>
            <Word item={open} className={styles.sheetWord} />
            <span className={page.small}>{open.romaji}</span>
            <span className={styles.sheetMeaning}>{open.meaning}</span>
            <span className={styles.sheetLevel}>
              {openLevel > 0 && <Level level={openLevel} />}
              {levelText(openLevel)}
            </span>
            <Button variant="secondary" onClick={() => audioService.play(open.audioText)}>
              <Icon name="volume" size={20} />
              {t.common.listen}
            </Button>
          </div>
        )}
      </BottomSheet>
    </main>
  )
}
