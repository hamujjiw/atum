import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import page from '@/components/app/Page.module.css'
import { Button, Cat, IconButton } from '@/components/ui'
import { CAT_STAGES, type CatMood, type CatStage } from '@/domain/catGrowth'
import { COSTUMES, type CostumeId } from '@/domain/costume'
import { MASCOTS } from '@/domain/mascot'
import { useStats } from '@/hooks/useStats'
import { reducedMotion } from '@/lib/motion'
import { t } from '@/strings/id'
import styles from './CatLab.module.css'

const MOODS: CatMood[] = ['idle', 'happy', 'cheer', 'sad', 'sleep']
const PET_MS = 1400
const AUTOPLAY_MS = 3200

/** Halaman tinjauan gerak kucing, tampil di mode demo. */
export function CatLab() {
  const navigate = useNavigate()
  const { cat } = useStats()
  const [stage, setStage] = useState<CatStage>(cat.stage)
  const [mood, setMood] = useState<CatMood>('idle')
  const [costume, setCostume] = useState<CostumeId | null>(null)
  const [autoplay, setAutoplay] = useState(true)
  const [petted, setPetted] = useState(false)
  const [still] = useState(reducedMotion)
  const timer = useRef(0)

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
            <Cat mascot={mascot} stage={stage} mood={shown} size={104} costume={costume} label="" />
            <figcaption>{t.mascots[mascot].name}</figcaption>
          </figure>
        ))}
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
