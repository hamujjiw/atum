import { usePracticeMarks, useWriteMarks } from '@/hooks/usePracticeMarks'
import { Mastery } from '@/components/ui/Mastery'
import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { addTour } from '@/domain/tabTour'
import { useDevicePref } from '@/hooks/useDevicePref'
import { AppTour } from '@/components/app/AppTour'
import { EventBanner } from '@/components/app/EventBanner'
import page from '@/components/app/Page.module.css'
import { CollectionProgress } from '@/components/app/CollectionProgress'
import { PickGrid } from '@/components/app/PickGrid'
import { DrillTile } from '@/components/app/DrillTile'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Icon, Jp } from '@/components/ui'
import type { Item, KanaCell, KanaScript, KanaSection } from '@/domain/content'
import {
  confusableAvailable,
  kanaFlashAvailable,
  kanaOrder,
  nextKanaToLearn,
} from '@/domain/kanaSession'
import {
  KANA_STAGE_PATH,
  kanaPassed,
  marksLessonDone,
  marksLessonOpen,
  pawGateProgress,
} from '@/domain/kanaGate'
import { MASTERED_LEVEL, type SrsItem } from '@/domain/srs'
import { useAdmin, useLearnedView } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useGuestGate } from '@/hooks/useGuestGate'
import { aidOn } from '@/hooks/useReadingAid'
import { useKanaLock } from '@/hooks/useKanaLock'
import { useSplashDone } from '@/hooks/useSplashDone'
import { cx } from '@/lib/cx'
import { audioService, prefService, progressService } from '@/services'
import { itemList, kanaTable } from '@/services/local/contentService'
import { t } from '@/strings'
import { KanjiBoard } from './KanjiBoard'
import { scriptOf, type Script } from './script'
import { HintText } from '@/components/exercises/HintText'
import { MemoryHint } from '@/components/exercises/MemoryHint'
import { preloadLetters, whenLettersReady } from '@/hooks/useMemory'
import { DrillActions } from '@/components/app/DrillActions'
import { ExampleSwitch, LetterWrite } from './LetterWrite'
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
  const navigate = useNavigate()
  const state = useAppState()
  const { progress } = useLearnedView()
  const admin = useAdmin()
  const splashDone = useSplashDone()
  useEffect(() => preloadLetters('kana'), [])
  const locked = !admin && !kanaPassed(progress.kana)
  const showKanaLock = useKanaLock()
  const back = location.state as { script?: unknown; startTour?: boolean } | null
  const [manualTour, setManualTour] = useState(() => back?.startTour === true)
  const [, setToursSeen] = useDevicePref('toursSeen')
  const [tourDismissed, setTourDismissed] = useState(false)
  const [script, setScript] = useState<Script>(() => {
    if (back?.startTour) return 'hira'
    const requested = scriptOf(back?.script) ?? 'hira'
    return requested === 'kanji' && locked ? 'hira' : requested
  })

  useEffect(() => {
    if (!(location.state as { startTour?: boolean } | null)?.startTour) return
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  const canAutoTour =
    locked &&
    Boolean(state.user?.onboarding) &&
    state.user?.settings.tourSeen !== true &&
    !state.demo.admin &&
    state.demo.homeStatus === 'normal'
  const tourOpen = splashDone && !tourDismissed && (manualTour || canAutoTour)

  const closeTour = useCallback(() => {
    setTourDismissed(true)
    setManualTour(false)
    void progressService.markTourSeen()
    // Diputar ulang dari Pengaturan: petunjuk tab lain ikut muncul lagi.
    setToursSeen(manualTour ? 'kana' : addTour(prefService.get('toursSeen'), 'kana'))
  }, [manualTour, setToursSeen])

  return (
    <main className={page.page}>
      <h1 className={page.title}>{t.kana.title}</h1>
      <Segmented<Script>
        label={t.kana.title}
        value={script}
        options={[
          { value: 'hira', label: t.kana.tabs.hira },
          { value: 'kata', label: t.kana.tabs.kata },
          { value: 'kanji', label: t.kana.tabs.kanji, locked },
        ]}
        onChange={(next) => {
          if (next === 'kanji' && locked) showKanaLock()
          else setScript(next)
        }}
      />
      {script === 'kanji' ? <KanjiBoard /> : <KanaBoard key={script} script={script} />}
      {tourOpen && <AppTour mode="kana" withInstall={manualTour} onClose={closeTour} />}
    </main>
  )
}

function KanaBoard({ script }: { script: KanaScript }) {
  const { go, prompt: guestPrompt } = useGuestGate()
  const { progress, srs, user } = useLearnedView()
  const showRomaji = aidOn(user?.settings.romaji)
  const [open, setOpenCell] = useState<KanaCell | null>(null)
  const [writing, setWriting] = useState(false)
  const [writeGuided, setWriteGuided] = useState(true)
  const [picking, setPicking] = useState(false)
  const [writeRow, setWriteRow] = useState<string | null>(null)
  const setOpen = (cell: KanaCell | null) => {
    setOpenCell(cell)
    setWriting(false)
  }

  const level = (id: string) => srs.items[id]?.lvl ?? 0
  const cells = kanaOrder(kanaTable, script)
  const pawOpen = kanaPassed(progress.kana)
  const marksDone = marksLessonDone(progress.kana)
  const upcoming = nextKanaToLearn(kanaTable, script, srs.items, !pawOpen && !marksDone)
  const learned = cells.filter((cell) => level(cell.id) > 0).length
  const marksNext =
    !pawOpen &&
    !marksDone &&
    upcoming.length === 0 &&
    marksLessonOpen(kanaTable, srs.items, progress.kana)
  const gate = pawGateProgress(kanaTable, srs.items, progress.kana)
  const canConfusable = confusableAvailable(kanaTable, script, srs.items)
  const canFlash = kanaFlashAvailable(kanaTable, script, srs.items)
  const openLevel = open ? level(open.id) : 0
  const example = open && openLevel > 0 ? exampleFor(open.kana, srs.items) : undefined

  // Klip huruf diunduh begitu papan tampil, supaya petak yang diketuk langsung berbunyi.
  useEffect(() => {
    audioService.preload(
      kanaOrder(kanaTable, script).map((cell) => ({ text: cell.kana, speaker: 'kana' as const })),
    )
  }, [script])

  // Huruf gabungan (きゃ) terdiri dari dua huruf, jadi tidak ditulis di satu kotak.
  const writable = cells.filter((cell) => [...cell.kana].length === 1 && level(cell.id) > 0)
  // Satu baris tabel jadi satu kelompok; ん ikut baris わ supaya tidak sendirian.
  const gojuon = kanaTable[script].gojuon
  const writeRows = [...gojuon.slice(0, -2), gojuon.slice(-2).flat(), ...kanaTable[script].dakuten]
    .map((row) => row.filter((cell) => cell !== null && writable.includes(cell)))
    .filter((row) => row.length > 0)
    .map((row) => row.map((cell) => cell!))
  const toWrite = writeRow
    ? (writeRows.find((row) => row[0]!.id === writeRow) ?? writable)
    : writable
  const writeDone = usePracticeMarks('write')
  const markWritten = useWriteMarks(
    writeRows.map((row) => ({ id: row[0]!.id, letters: row.map((cell) => cell.id) })),
  )
  const canWrite = open !== null && [...open.kana].length === 1
  const writeNext = open
    ? (toWrite.find((cell) => cells.indexOf(cell) > cells.indexOf(open)) ??
      toWrite.find((cell) => cell.id !== open.id))
    : undefined
  const showLetter = (cell: KanaCell) => {
    audioService.play(cell.kana, { speaker: 'kana' })
    setOpenCell(cell)
  }
  const startWriting = (row: string | null) => {
    const first = writable.find((cell) => cell.id === row) ?? writable[0]
    if (!first) return
    setPicking(false)
    setWriteRow(row)
    showLetter(first)
    setWriteGuided(false)
    setWriting(true)
  }

  const tap = (cell: KanaCell) => {
    audioService.play(cell.kana, { speaker: 'kana' })
    whenLettersReady('kana', () => setOpen(cell))
  }

  return (
    <>
      <section className={styles.hero} data-tour="kana-start">
        <h2 className="sr-only">{t.kana.heading(t.kana.tabs[script])}</h2>
        <CollectionProgress
          city={pawOpen ? t.kana.tabs[script] : t.kana.pawProgressShort}
          count={pawOpen ? learned : gate.done}
          total={pawOpen ? cells.length : gate.total}
          label={
            pawOpen
              ? t.kana.learnedCount(learned, cells.length)
              : t.kana.pawProgress(gate.done, gate.total)
          }
        />
        <DrillActions
          main={
            upcoming.length > 0 ? (
              <Button block onClick={() => go(`/pelajari-kana/${script}`)}>
                {t.kana.learn}
                <Jp className={styles.learnGlyphs}>
                  {upcoming.map((cell) => cell.kana).join(' ')}
                </Jp>
              </Button>
            ) : marksNext ? (
              <Button block onClick={() => go(`${KANA_STAGE_PATH}/bertitik`)}>
                {t.kanaGate.marks.learn}
              </Button>
            ) : undefined
          }
          drills={
            learned > 0 || canConfusable || canFlash ? (
              <>
                {learned > 0 && (
                  <DrillTile
                    icon="cards"
                    title={t.kana.drillLetters}
                    onClick={() => go(`/latihan-kana/${script}`)}
                  />
                )}
                {writable.length > 0 && (
                  <DrillTile
                    icon="pencil"
                    title={t.kana.writeDrill}
                    onClick={() => (writeRows.length < 2 ? startWriting(null) : setPicking(true))}
                  />
                )}
                {canConfusable && (
                  <DrillTile
                    icon="shuffle"
                    title={t.kana.confusableTitle}
                    onClick={() => go(`/latihan-kana/${script}/mirip`)}
                  />
                )}
                {canFlash && (
                  <DrillTile
                    icon="bolt"
                    title={t.kana.flashTitle}
                    onClick={() => go(`/kana/kilat/${script}`)}
                  />
                )}
              </>
            ) : undefined
          }
        />
        {!pawOpen && (
          <Button
            block
            variant="secondary"
            onClick={() => go(`${KANA_STAGE_PATH}/tes?lewati=1`, { state: { script } })}
          >
            {t.kanaGate.skipTest}
          </Button>
        )}
      </section>
      {!pawOpen && <EventBanner variant="home" />}

      {SECTIONS.map((section) => (
        <section key={section} className={styles.section}>
          <h2 className={page.sectionLabel}>{t.kana.sections[section]}</h2>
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
                  aria-label={t.kana.cellLabel(
                    cell.kana,
                    showRomaji ? cell.romaji : '',
                    levelText(level(cell.id)),
                  )}
                  onClick={() => tap(cell)}
                >
                  <Jp glyph className={styles.kana}>
                    {cell.kana}
                  </Jp>
                  {showRomaji && (
                    <span
                      lang="ja-Latn"
                      translate="no"
                      className={cx(styles.romaji, 'notranslate')}
                    >
                      {cell.romaji}
                    </span>
                  )}
                  {level(cell.id) > 0 && (
                    <Mastery level={level(cell.id)} size={18} className={styles.cellPaw} />
                  )}
                </button>
              ) : (
                <span key={`${section}-${index}`} aria-hidden="true" />
              ),
            )}
          </div>
        </section>
      ))}

      <BottomSheet
        open={open !== null}
        onClose={() => setOpen(null)}
        ariaLabel={open ? open.kana : t.kana.title}
        corner={
          open && writing ? <ExampleSwitch on={writeGuided} onChange={setWriteGuided} /> : undefined
        }
      >
        {open && writing && (
          <LetterWrite
            key={`${open.id}:${writeGuided}`}
            id={open.id}
            letter={open.kana}
            guided={writeGuided}
            onWritten={() => markWritten(open.id)}
            onClose={() => setWriting(false)}
            onNext={writeNext && (() => showLetter(writeNext))}
          />
        )}
        {open && !writing && (
          <div className={styles.sheet}>
            <div className={styles.sheetHero}>
              <button
                type="button"
                className={styles.sheetPlay}
                aria-label={`${t.common.listen} ${open.kana}`}
                onClick={() => audioService.play(open.kana, { speaker: 'kana' })}
              >
                <Jp glyph className={styles.sheetKana}>
                  {open.kana}
                </Jp>
              </button>
              <span className={styles.sheetText}>
                {showRomaji && (
                  <span
                    lang="ja-Latn"
                    translate="no"
                    className={cx(styles.sheetRomaji, 'notranslate')}
                  >
                    {open.romaji}
                  </span>
                )}
                <span className={styles.sheetLevel}>
                  {openLevel > 0 && (
                    <Mastery level={openLevel} size={20} className={styles.cellPaw} />
                  )}
                  {levelText(openLevel)}
                </span>
              </span>
            </div>
            <MemoryHint type="kana" letter={open.kana} />
            {canWrite && (
              <Button
                block
                variant="secondary"
                icon={<Icon name="pencil" size={22} />}
                onClick={() => {
                  setWriteRow(null)
                  setWriteGuided(true)
                  setWriting(true)
                }}
              >
                {t.kana.tryWrite}
              </Button>
            )}
            <div className={styles.example}>
              <span className={page.micro}>{t.kana.example}</span>
              {example ? (
                <button
                  type="button"
                  className={styles.exampleRow}
                  onClick={() => audioService.play(example.audioText)}
                >
                  <span className={styles.exampleText}>
                    <HintText text={example.jp} hints={false} className={styles.exampleJp} />
                    <span>{example.meaning}</span>
                    {showRomaji && (
                      <span lang="ja-Latn" translate="no" className={cx(page.micro, 'notranslate')}>
                        {example.romaji}
                      </span>
                    )}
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
      <BottomSheet
        open={picking}
        onClose={() => setPicking(false)}
        title={t.kana.writePick}
        footer={
          <Button block onClick={() => startWriting(null)}>
            {t.kana.writeAll}
          </Button>
        }
      >
        <PickGrid
          jp
          cells={writeRows.map((row) => ({
            id: row[0]!.id,
            text: row[0]!.kana,
            note: row.map((cell) => cell.kana).join(''),
            noteJp: true,
            done: writeDone(row[0]!.id),
          }))}
          onPick={startWriting}
        />
      </BottomSheet>
      {guestPrompt}
    </>
  )
}
