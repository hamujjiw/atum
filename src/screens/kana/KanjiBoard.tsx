import { useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon, Jp, Paw, ProgressBar } from '@/components/ui'
import type { Item } from '@/domain/content'
import { furiganaParts } from '@/domain/hints'
import { kanjiOrder, nextKanjiToLearn } from '@/domain/kanjiSession'
import { MASTERED_LEVEL } from '@/domain/srs'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { course, itemList, itemsById } from '@/services/local/contentService'
import { t } from '@/strings/id'
import styles from './KanaTable.module.css'

const kanji = kanjiOrder(itemsById)

/** Kanji dikelompokkan per unit tempat kanji itu pertama kali dipakai. */
const sections = course.stages.flatMap((stage) =>
  stage.units
    .map((unit) => ({
      id: unit.id,
      title: t.kana.kanjiSection(unit.code, unit.title),
      items: unit.items
        .map((id) => itemsById[id])
        .filter((item): item is Item => item?.type === 'kanji'),
    }))
    .filter((section) => section.items.length > 0),
)

const wordOf = (item: Item) =>
  itemList.find((entry) => entry.type === 'vocab' && entry.jp === item.example)

function levelText(level: number) {
  return level === 0 ? t.kana.notLearned : t.kana.level(level)
}

function WithReading({ word }: { word: Item }) {
  return (
    <Jp className={styles.exampleJp}>
      {furiganaParts(word.jp, word.audioText).map((part, index) =>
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

/** Tab Huruf bagian Kanji (beta): kanji dari Tahap 2 dan seterusnya, belajar 2 per sesi. */
export function KanjiBoard() {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const [open, setOpen] = useState<Item | null>(null)

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const upcoming = nextKanjiToLearn(itemsById, srs.items)
  const learned = kanji.filter((item) => level(item.id) > 0).length
  const mastered = kanji.filter((item) => level(item.id) >= MASTERED_LEVEL).length
  const openLevel = open ? level(open.id) : 0
  const word = open ? wordOf(open) : undefined

  const tap = (item: Item) => {
    const example = wordOf(item)
    audioService.play(example?.audioText ?? item.audioText)
    setOpen(item)
  }

  return (
    <>
      <section className={styles.hero}>
        <h1 className={page.title}>
          {t.kana.kanjiHeading}
          <span className={styles.betaStamp}>{t.kana.beta}</span>
        </h1>
        <p className={page.small}>{t.kana.kanjiSubtitle}</p>
        <div className={styles.heroProgress}>
          <ProgressBar
            value={learned / kanji.length}
            tone="primary"
            label={t.kana.kanjiCount(learned, kanji.length)}
          />
          <span className={page.micro}>
            {t.kana.kanjiCount(learned, kanji.length)} · {t.kana.masteredCount(mastered)}
          </span>
        </div>
        <Button
          block
          disabled={upcoming.length === 0}
          onClick={() => navigate('/pelajari-kana/kanji')}
        >
          {upcoming.length > 0 ? (
            <>
              {t.kana.learnKanji}
              <Jp className={styles.learnGlyphs}>{upcoming.map((item) => item.jp).join(' ')}</Jp>
            </>
          ) : (
            t.kana.allKanjiLearned
          )}
        </Button>
        <Button
          block
          variant="secondary"
          disabled={learned === 0}
          onClick={() => navigate('/latihan-kana/kanji')}
        >
          {learned === 0 ? t.kana.practiceKanjiEmpty : t.kana.practiceTitle}
        </Button>
      </section>

      <p className={styles.betaNote}>
        <Icon name="bulb" size={20} className={styles.betaIcon} />
        {t.kana.betaNote}
      </p>

      {sections.map((section) => (
        <section key={section.id} className={styles.section}>
          <h2 className={page.micro}>{section.title}</h2>
          <div className={cx(styles.grid, styles.gridKanji)}>
            {section.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cx(
                  styles.cell,
                  level(item.id) === 0 && styles.cellNew,
                  level(item.id) >= MASTERED_LEVEL && styles.cellMastered,
                )}
                aria-label={t.kana.cellLabel(
                  item.jp,
                  item.meaning ?? '',
                  levelText(level(item.id)),
                )}
                onClick={() => tap(item)}
              >
                <Jp className={styles.kanji}>{item.jp}</Jp>
                <span className={styles.kanjiMeaning}>{item.meaning?.split(';')[0]}</span>
                {level(item.id) > 0 && (
                  <Paw size={18} filled={level(item.id) - 1} className={styles.cellPaw} />
                )}
              </button>
            ))}
          </div>
        </section>
      ))}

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
            {word && (
              <div className={styles.example}>
                <span className={page.micro}>{t.kana.example}</span>
                <button
                  type="button"
                  className={styles.exampleRow}
                  onClick={() => audioService.play(word.audioText)}
                >
                  <WithReading word={word} />
                  <span className={page.grow}>
                    <span>{word.meaning}</span>
                    <span className={page.micro}>{word.romaji}</span>
                  </span>
                  <Icon name="volume" size={20} className={styles.exampleIcon} />
                </button>
              </div>
            )}
          </div>
        )}
      </BottomSheet>
    </>
  )
}
