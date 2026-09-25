import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import { CatHuddle } from '@/components/app/CatHuddle'
import { Button, Cat, IconButton, Jp, Logo, Paw } from '@/components/ui'
import { MASCOTS, type MascotId } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { audioService, progressService } from '@/services'
import { t } from '@/strings/id'
import styles from './Intro.module.css'

const STORY = t.intro.slides.length
const KANA = ['あ', 'い', 'う', 'え', 'お']
const GROWTH = ['bayi', 'remaja', 'dewasa'] as const
const GROWTH_SIZE = [100, 120, 132]

function Scene({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className={styles.scene}>
        <Logo size="lg" className={styles.pop} />
        <span className={styles.pop} style={delay(250)}>
          <CatHuddle label={t.welcome.catAlt} scale={0.85} />
        </span>
      </div>
    )
  }
  if (index === 1) {
    return (
      <div className={styles.scene}>
        <div className={styles.tiles} aria-hidden="true">
          {KANA.map((kana, order) => (
            <span
              key={kana}
              lang="ja"
              className={cx(styles.tile, styles.flip)}
              style={delay(order * 140)}
            >
              {kana}
            </span>
          ))}
        </div>
        <div className={cx(styles.word, styles.rise)} style={delay(900)}>
          <span className={styles.drop} aria-hidden="true">
            💧
          </span>
          <Jp className={styles.wordJp}>みず</Jp>
          <span className={styles.wordMeaning}>mizu · {t.intro.wordMeaning}</span>
        </div>
      </div>
    )
  }
  if (index === 2) {
    return (
      <div className={styles.scene}>
        <div className={styles.trail} aria-hidden="true">
          {[0, 1, 2, 3].map((order) => (
            <span
              key={order}
              className={styles.step}
              style={
                { ...delay(order * 420), '--x': `${(order % 2) * 56 - 28}px` } as CSSProperties
              }
            >
              <Paw size={46} />
            </span>
          ))}
          <span className={cx(styles.goal, styles.pop)} style={delay(1750)}>
            {t.intro.goal}
          </span>
        </div>
      </div>
    )
  }
  return (
    <div className={styles.scene}>
      <div className={styles.growth} aria-hidden="true">
        {GROWTH.map((stage, order) => (
          <span key={stage} className={styles.pop} style={delay(order * 450)}>
            <Cat mascot="atum" stage={stage} mood="happy" size={GROWTH_SIZE[order]} label="" />
          </span>
        ))}
      </div>
    </div>
  )
}

/** Pengenalan singkat untuk pengguna baru, diakhiri memilih kucing yang diadopsi. */
export function Intro() {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState<MascotId | null>(null)
  const [busy, setBusy] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const adopting = index >= STORY

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [index])

  const adopt = async () => {
    if (!chosen) return
    setBusy(true)
    await progressService.setMascot(chosen)
    audioService.cue('celebrate')
    navigate('/onboarding', { replace: true })
  }

  return (
    <main className={styles.screen}>
      <header className={styles.top}>
        <IconButton
          icon="chevronLeft"
          label={t.intro.back}
          onClick={() => (index === 0 ? navigate('/mulai') : setIndex(index - 1))}
        />
        <div
          className={styles.dots}
          role="img"
          aria-label={t.intro.progress(Math.min(index + 1, STORY + 1), STORY + 1)}
        >
          {Array.from({ length: STORY + 1 }, (_, dot) => (
            <span key={dot} className={cx(dot <= index && styles.dotOn)} />
          ))}
        </div>
        {!adopting ? (
          <button type="button" className={styles.skip} onClick={() => setIndex(STORY)}>
            {t.intro.skip}
          </button>
        ) : (
          <span className={styles.skipSpace} />
        )}
      </header>

      {!adopting ? (
        <section key={index} className={styles.slide}>
          <Scene index={index} />
          <div className={styles.text}>
            <h1 ref={title} tabIndex={-1} className={styles.title}>
              {t.intro.slides[index]?.title}
            </h1>
            <p className={styles.body}>{t.intro.slides[index]?.body}</p>
          </div>
        </section>
      ) : (
        <section className={styles.adopt}>
          <div className={styles.text}>
            <h1 ref={title} tabIndex={-1} className={styles.title}>
              {t.intro.adoptTitle}
            </h1>
            <p className={styles.body}>{t.intro.adoptBody}</p>
          </div>
          <div className={styles.cards} role="radiogroup" aria-label={t.intro.adoptGroup}>
            {MASCOTS.map((mascot) => {
              const info = t.mascots[mascot]
              const selected = chosen === mascot
              return (
                <button
                  key={mascot}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className={cx(styles.card, selected && styles.cardOn)}
                  onClick={() => {
                    audioService.cue('tap')
                    setChosen(mascot)
                  }}
                >
                  <Cat
                    mascot={mascot}
                    stage="remaja"
                    mood={selected ? 'happy' : 'idle'}
                    size={96}
                    label=""
                  />
                  <span className={styles.cardText}>
                    <span className={styles.cardName}>
                      {info.name}
                      <span className={styles.trait}>{info.trait}</span>
                    </span>
                    <span className={styles.cardBody}>{info.body}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <p className={styles.note}>{t.intro.adoptNote}</p>
        </section>
      )}

      <footer className={styles.foot}>
        {adopting ? (
          <Button block disabled={!chosen} loading={busy} onClick={adopt}>
            {chosen ? t.intro.adopt(t.mascots[chosen].name) : t.intro.adoptTitle}
          </Button>
        ) : (
          <Button block onClick={() => setIndex(index + 1)} autoFocus={index === 0}>
            {t.intro.next}
          </Button>
        )}
      </footer>
    </main>
  )
}
