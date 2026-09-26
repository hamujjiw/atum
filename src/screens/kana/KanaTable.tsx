import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Icon, Jp, Paw, ProgressBar } from '@/components/ui'
import type { Item, KanaCell, KanaScript, KanaSection } from '@/domain/content'
import { kanaOrder, nextKanaToLearn } from '@/domain/kanaSession'
import { MASTERED_LEVEL, type SrsItem } from '@/domain/srs'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { audioService } from '@/services'
import { itemList, itemsById, kanaTable } from '@/services/local/contentService'
import { t } from '@/strings/id'
import { KanjiBoard } from './KanjiBoard'
import { scriptOf, type Script } from './script'
import styles from './KanaTable.module.css'

const SECTIONS: KanaSection[] = ['gojuon', 'dakuten', 'yoon']

function levelText(level: number) {
  return level === 0 ? t.kana.notLearned : t.kana.level(level)
}

function exampleFor(kana: string, srs: Record<string, SrsItem>): Item | undefined {
  const known = new Set(
    itemList.filter((item) => item.type === 'kana' && srs[item.id]).map((item) => item.jp),
  )
  return itemList.find(
    (item) =>
      item.type === 'vocab' &&
      item.jp.includes(kana) &&
      item.jp !== kana &&
      [...item.jp].every((char) => known.has(char)),
  )
}

export function KanaTable() {
  const location = useLocation()
  const back = location.state as { script?: unknown } | null
  const [script, setScript] = useState<Script>(scriptOf(back?.script) ?? 'hira')

  return (
    <main className={page.page}>
      <Segmented<Script>
        label={t.kana.title}
        value={script}
        options={[
          { value: 'hira', label: t.kana.tabs.hira },
          { value: 'kata', label: t.kana.tabs.kata },
          { value: 'kanji', label: t.kana.tabs.kanji },
        ]}
        onChange={setScript}
      />
      {script === 'kanji' ? <KanjiBoard /> : <KanaBoard key={script} script={script} />}
    </main>
  )
}

function KanaBoard({ script }: { script: KanaScript }) {
  const navigate = useNavigate()
  const { srs } = useAppState()
  const [open, setOpen] = useState<KanaCell | null>(null)

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const cells = kanaOrder(kanaTable, script)
  const upcoming = nextKanaToLearn(kanaTable, script, srs.items)
  const learned = cells.filter((cell) => level(cell.id) > 0).length
  const mastered = cells.filter((cell) => level(cell.id) >= MASTERED_LEVEL).length
  const openLevel = open ? level(open.id) : 0
  const openItem = open ? itemsById[open.id] : undefined
  const example = open && openLevel > 0 ? exampleFor(open.kana, srs.items) : undefined

  const tap = (cell: KanaCell) => {
    audioService.play(itemsById[cell.id]?.audioText ?? cell.kana)
    setOpen(cell)
  }

  return (
    <>
      <section className={styles.hero}>
        <h1 className={page.title}>{t.kana.heading(t.kana.tabs[script])}</h1>
        <p className={page.small}>{t.kana.subtitle}</p>
        <div className={styles.heroProgress}>
          <ProgressBar
            value={learned / cells.length}
            tone="primary"
            label={t.kana.learnedCount(learned, cells.length)}
          />
          <span className={page.micro}>
            {t.kana.learnedCount(learned, cells.length)} · {t.kana.masteredCount(mastered)}
          </span>
        </div>
        <Button
          block
          disabled={upcoming.length === 0}
          onClick={() => navigate(`/pelajari-kana/${script}`)}
        >
          {upcoming.length > 0 ? (
            <>
              {t.kana.learn}
              <Jp className={styles.learnGlyphs}>{upcoming.map((cell) => cell.kana).join(' ')}</Jp>
            </>
          ) : (
            t.kana.allLearned
          )}
        </Button>
        <Button
          block
          variant="secondary"
          disabled={learned === 0}
          onClick={() => navigate(`/latihan-kana/${script}`)}
        >
          {learned === 0 ? t.kana.practiceEmpty : t.kana.practiceTitle}
        </Button>
      </section>

      <p className={styles.legend}>
        <Paw size={22} filled={2} className={styles.legendPaw} />
        {t.kana.legend}
      </p>

      {SECTIONS.map((section) => (
        <section key={section} className={styles.section}>
          <h2 className={page.micro}>{t.kana.sections[section]}</h2>
          <div className={cx(styles.grid, section === 'yoon' && styles.grid3)}>
            {kanaTable[script][section].flat().map((cell, index) =>
              cell ? (
                <button
                  key={cell.id}
                  type="button"
                  className={cx(
                    styles.cell,
                    level(cell.id) === 0 && styles.cellNew,
                    level(cell.id) >= MASTERED_LEVEL && styles.cellMastered,
                  )}
                  aria-label={t.kana.cellLabel(cell.kana, cell.romaji, levelText(level(cell.id)))}
                  onClick={() => tap(cell)}
                >
                  <Jp className={styles.kana}>{cell.kana}</Jp>
                  <span className={styles.romaji}>{cell.romaji}</span>
                  {level(cell.id) > 0 && (
                    <Paw size={18} filled={level(cell.id) - 1} className={styles.cellPaw} />
                  )}
                </button>
              ) : (
                <span key={`${section}-${index}`} aria-hidden="true" />
              ),
            )}
          </div>
        </section>
      ))}

      <BottomSheet open={open !== null} onClose={() => setOpen(null)}>
        {open && (
          <div className={styles.sheet}>
            <div className={styles.sheetHero}>
              <Jp className={styles.sheetKana}>{open.kana}</Jp>
              <span className={styles.sheetText}>
                <span className={styles.sheetRomaji}>{open.romaji}</span>
                <span className={styles.sheetLevel}>
                  {openLevel > 0 && (
                    <Paw size={20} filled={openLevel - 1} className={styles.cellPaw} />
                  )}
                  {levelText(openLevel)}
                </span>
              </span>
            </div>
            <Button
              variant="secondary"
              block
              icon={<Icon name="volume" size={20} />}
              onClick={() => audioService.play(openItem?.audioText ?? open.kana)}
            >
              {t.common.listen}
            </Button>
            <div className={styles.example}>
              <span className={page.micro}>{t.kana.example}</span>
              {example ? (
                <button
                  type="button"
                  className={styles.exampleRow}
                  onClick={() => audioService.play(example.audioText)}
                >
                  <Jp className={styles.exampleJp}>{example.jp}</Jp>
                  <span className={page.grow}>
                    <span>{example.meaning}</span>
                    <span className={page.micro}>{example.romaji}</span>
                  </span>
                  <Icon name="volume" size={20} className={styles.exampleIcon} />
                </button>
              ) : (
                <span className={page.small}>{t.kana.noExample}</span>
              )}
            </div>
          </div>
        )}
      </BottomSheet>
    </>
  )
}
