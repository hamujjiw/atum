import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { PuzzlePop } from '@/components/app/PuzzlePop'
import { Segmented } from '@/components/app/Segmented'
import page from '@/components/app/Page.module.css'
import { ComboPop } from '@/components/player/ComboPop'
import { Button, Cat, IconButton } from '@/components/ui'
import { CatLooks } from '@/components/app/CatLooks'
import { colorLabel, patternLabel } from '@/components/app/catLookLabels'
import { colorOptions, DEFAULT_LOOK, PATTERN_IDS, type CatLook } from '@/domain/catLook'
import { CAT_STAGES, type CatMood, type CatStage } from '@/domain/catGrowth'
import type { ComboPage } from '@/domain/combo'
import { COSTUMES, PIECES_PER_COSTUME, STAGE_COSTUMES, type CostumeId } from '@/domain/costume'
import { MASCOTS } from '@/domain/mascot'
import { useStats } from '@/hooks/useStats'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './CatLab.module.css'

const MOODS: CatMood[] = ['idle', 'happy', 'cheer', 'sad', 'sleep', 'walk', 'wave']
const PET_MS = 1400
const AUTOPLAY_MS = 3200

/** Halaman tinjauan gerak kucing, tampil di mode demo. */
export function CatLab() {
  const navigate = useNavigate()
  const { cat } = useStats()
  const [stage, setStage] = useState<CatStage>(cat.stage)
  const [mood, setMood] = useState<CatMood>('idle')
  const [costume, setCostume] = useState<CostumeId | null>(null)
  const [look, setLook] = useState<CatLook>(DEFAULT_LOOK)
  const [autoplay, setAutoplay] = useState(true)
  const [petted, setPetted] = useState(false)
  const [still] = useState(reducedMotion)
  const [combo, setCombo] = useState<{ page: ComboPage; key: number } | null>(null)
  const [puzzle, setPuzzle] = useState<{ pieces: number[]; fresh: number; key: number } | null>(
    null,
  )
  const timer = useRef(0)
  const closeCombo = useCallback(() => setCombo(null), [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (!autoplay) return
    const interval = window.setInterval(
      () => setMood((current) => MOODS[(MOODS.indexOf(current) + 1) % MOODS.length] ?? 'idle'),
      AUTOPLAY_MS,
    )
    return () => window.clearInterval(interval)
  }, [autoplay])

  const pet = () => {
    setPetted(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setPetted(false), PET_MS)
  }
  const shown = petted ? 'happy' : mood

  const playPuzzle = (last: boolean) => {
    const fresh = Math.floor(Math.random() * PIECES_PER_COSTUME)
    const pieces = last ? Array.from({ length: PIECES_PER_COSTUME }, (_, index) => index) : [fresh]
    setPuzzle({ pieces, fresh, key: Date.now() })
  }

  return (
    <main className={styles.lab}>
      <div className={styles.head}>
        <IconButton icon="chevronLeft" label={t.common.back} onClick={() => navigate(-1)} />
        <h1 className={page.title}>{t.catLab.title}</h1>
        <span className={styles.chip}>{t.catLab.chip}</span>
      </div>
      <p className={page.small}>{t.catLab.body}</p>
      {still && <p className={styles.notice}>{t.catLab.reducedMotion}</p>}

      <button type="button" className={styles.stageCat} onClick={pet} aria-label={t.catLab.petHint}>
        <Cat stage={stage} mood={shown} size={210} costume={costume} label="" />
      </button>
      <p className={styles.hint}>{t.catLab.petHint}</p>

      <Segmented<CatMood>
        label={t.catLab.mood}
        value={mood}
        options={MOODS.map((value) => ({ value, label: t.catLab.moods[value] }))}
        onChange={(value) => {
          setAutoplay(false)
          setMood(value)
        }}
      />
      {!autoplay && (
        <Button variant="ghost" onClick={() => setAutoplay(true)}>
          {t.catLab.autoplay}
        </Button>
      )}

      <h2 className={page.section}>{t.catLab.compare}</h2>
      <div className={styles.compare}>
        {MASCOTS.map((mascot) => (
          <figure key={mascot}>
            <Cat
              mascot={mascot}
              stage={stage}
              mood={shown}
              size={104}
              costume={costume}
              look={look}
              label=""
            />
            <figcaption>{t.mascots[mascot].name}</figcaption>
          </figure>
        ))}
      </div>

      <h2 className={page.section}>{t.look.title}</h2>
      <CatLooks
        mascot={MASCOTS[0]!}
        stage={stage}
        look={look}
        name=""
        onLook={setLook}
        onName={() => undefined}
      />
      <h2 className={page.section}>{t.catLab.patterns}</h2>
      <div className={styles.compare}>
        {PATTERN_IDS.flatMap((pattern) =>
          (pattern === 'asli' ? MASCOTS : colorOptions(pattern)).map((value) => {
            const mascot = pattern === 'asli' ? (value as (typeof MASCOTS)[number]) : MASCOTS[0]!
            const shown =
              pattern === 'asli' ? look : { ...look, pattern, color: value as CatLook['color'] }
            return (
              <figure key={`${pattern}-${value}`} data-pattern={`${pattern}-${value}`}>
                <Cat
                  mascot={mascot}
                  stage={stage}
                  mood="idle"
                  animated={false}
                  size={104}
                  costume={costume}
                  look={shown}
                  label=""
                />
                <figcaption>
                  {pattern === 'asli'
                    ? patternLabel(mascot, pattern)
                    : `${patternLabel(mascot, pattern)} · ${colorLabel(pattern, value as CatLook['color'])}`}
                </figcaption>
              </figure>
            )
          }),
        )}
      </div>

      <h2 className={page.section}>{t.catLab.costume}</h2>
      <div className={styles.chips} role="radiogroup" aria-label={t.catLab.costume}>
        {[null, ...COSTUMES].map((value) => (
          <button
            key={value ?? 'none'}
            type="button"
            role="radio"
            aria-checked={costume === value}
            className={styles.costumeChip}
            onClick={() => setCostume(value)}
          >
            {value ? t.costumes[value].name : t.catLab.noCostume}
          </button>
        ))}
      </div>
      <h2 className={page.section}>{t.catLab.stages}</h2>
      <div className={styles.stages}>
        {CAT_STAGES.map((value) => (
          <figure key={value}>
            <Cat stage={value} mood={shown} size={120} costume={costume} label="" />
            <figcaption>{t.cat.stage[value]}</figcaption>
          </figure>
        ))}
      </div>

      <h2 className={page.section}>{t.catLab.combo}</h2>
      <p className={page.small}>{t.catLab.comboBody}</p>
      <div className={styles.comboButtons}>
        {([5, 10] as const).map((value) => (
          <Button
            key={value}
            variant="secondary"
            onClick={() => setCombo({ page: value, key: Date.now() })}
          >
            {t.catLab.comboPlay(value)}
          </Button>
        ))}
      </div>
      {combo && (
        <ComboPop
          key={combo.key}
          page={combo.page}
          stage={stage}
          costume={costume}
          onDone={closeCombo}
        />
      )}

      <h2 className={page.section}>{t.catLab.puzzle}</h2>
      <p className={page.small}>{t.catLab.puzzleBody}</p>
      <div className={styles.comboButtons}>
        <Button variant="secondary" onClick={() => playPuzzle(false)}>
          {t.catLab.puzzleFirst}
        </Button>
        <Button variant="secondary" onClick={() => playPuzzle(true)}>
          {t.catLab.puzzleLast}
        </Button>
      </div>
      {puzzle && (
        <PuzzlePop
          key={puzzle.key}
          costume={costume ?? STAGE_COSTUMES[1]?.[0] ?? 'onigiri'}
          total={PIECES_PER_COSTUME}
          pieces={puzzle.pieces}
          fresh={puzzle.fresh}
          stage={2}
          wait={0}
        />
      )}

      <h2 className={page.section}>{t.catLab.stage}</h2>
      <Segmented<CatStage>
        label={t.catLab.stage}
        value={stage}
        options={CAT_STAGES.map((value) => ({ value, label: t.cat.stage[value] }))}
        onChange={setStage}
      />
    </main>
  )
}
