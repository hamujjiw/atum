import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import page from '@/components/app/Page.module.css'
import { ComboPop } from '@/components/player/ComboPop'
import { Button, Cat, IconButton } from '@/components/ui'
import { CatLooks } from '@/components/app/CatLooks'
import { colorLabel, patternLabel } from '@/components/app/catLookLabels'
import { colorOptions, DEFAULT_LOOK, eyeOptions, PATTERN_IDS, type CatLook } from '@/domain/catLook'
import type { ComboPage } from '@/domain/combo'
import { catalogEntry } from '@/domain/closet'
import { ITEMS, type ItemId, type Wear } from '@/domain/costume'
import { MASCOTS, type CatMood } from '@/domain/mascot'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings'
import styles from './CatLab.module.css'

const MOODS: CatMood[] = ['idle', 'happy', 'cheer', 'sad', 'sleep', 'walk', 'wave']
const PET_MS = 1400
const AUTOPLAY_MS = 3200

/** Halaman tinjauan gerak kucing, tampil di mode demo. */
export function CatLab() {
  const navigate = useNavigate()
  const [mood, setMood] = useState<CatMood>('idle')
  const [wear, setWear] = useState<Wear>({})
  const [look, setLook] = useState<CatLook>(DEFAULT_LOOK)
  const [autoplay, setAutoplay] = useState(true)
  const [petted, setPetted] = useState(false)
  const [still] = useState(reducedMotion)
  const [combo, setCombo] = useState<{ page: ComboPage; key: number } | null>(null)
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
        <Cat mood={shown} size={210} wear={wear} label="" />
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
            <Cat mascot={mascot} mood={shown} size={104} wear={wear} look={look} label="" />
            <figcaption>{t.mascots[mascot].name}</figcaption>
          </figure>
        ))}
      </div>

      <h2 className={page.section}>{t.look.title}</h2>
      <CatLooks
        mascot={MASCOTS[0]!}
        look={look}
        name=""
        onLook={setLook}
        onName={() => undefined}
      />
      <h2 className={page.section}>{t.catLab.patterns}</h2>
      <div className={styles.compare}>
        {PATTERN_IDS.flatMap((pattern) =>
          pattern === 'asli'
            ? MASCOTS.map((mascot) => (
                <figure key={`asli-${mascot}`} data-pattern={`asli-${mascot}`}>
                  <Cat
                    mascot={mascot}
                    mood="idle"
                    animated={false}
                    size={104}
                    wear={wear}
                    look={look}
                    label=""
                  />
                  <figcaption>{patternLabel(mascot, pattern)}</figcaption>
                </figure>
              ))
            : colorOptions(pattern).flatMap((color) =>
                eyeOptions({ pattern, color }).map((eyes) => {
                  const shown = { ...look, pattern, color, eyes }
                  return (
                    <figure
                      key={`${pattern}-${color}-${eyes}`}
                      data-pattern={`${pattern}-${color}-${eyes}`}
                    >
                      <Cat
                        mascot={MASCOTS[0]!}
                        mood="idle"
                        animated={false}
                        size={104}
                        wear={wear}
                        look={shown}
                        label=""
                      />
                      <figcaption>
                        {`${patternLabel(MASCOTS[0]!, pattern)} · ${colorLabel(pattern, color)} · ${t.look.eyeName[eyes]}`}
                      </figcaption>
                    </figure>
                  )
                }),
              ),
        )}
      </div>

      <h2 className={page.section}>{t.catLab.costume}</h2>
      <div className={styles.chips} role="radiogroup" aria-label={t.catLab.costume}>
        {[null, ...ITEMS].map((value: ItemId | null) => {
          const slot = value ? catalogEntry(value)?.slot : undefined
          return (
            <button
              key={value ?? 'none'}
              type="button"
              role="radio"
              aria-checked={
                value === null
                  ? !wear.head && !wear.body && !wear.hand
                  : slot
                    ? wear[slot] === value
                    : false
              }
              className={styles.costumeChip}
              onClick={() =>
                setWear((current) =>
                  value === null || !slot
                    ? {}
                    : { ...current, [slot]: current[slot] === value ? undefined : value },
                )
              }
            >
              {value ? t.items[value].name : t.catLab.noCostume}
            </button>
          )
        })}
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
      {combo && <ComboPop key={combo.key} page={combo.page} wear={wear} onDone={closeCombo} />}
    </main>
  )
}
