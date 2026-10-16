import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import { CatPile } from '@/components/app/CatPile'
import { Button, Cat, Icon, IconButton, Jp, Logo, Paw } from '@/components/ui'
import { MASCOTS, type MascotId } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { LOCALES, localeService, progressService, type Locale } from '@/services'
import { t } from '@/strings'
import styles from './Intro.module.css'

const STORY = t.intro.slides.length
/** Pilihan bahasa tampil tepat setelah sapaan pertama, lalu cerita berlanjut dan diakhiri adopsi. */
const LANGUAGE = 1
const ADOPT = STORY + 1
const STEPS = ADOPT + 1
/** Penanda supaya perkenalan berlanjut setelah halaman dimuat ulang karena bahasa diganti. */
const RESUME = 'kenalan'
const slideOf = (step: number) => (step < LANGUAGE ? step : step - 1)
const otherLocale = LOCALES.find((locale) => locale !== localeService.locale) ?? 'en'
const KANA = ['あ', 'い', 'う', 'え', 'お']
const GROWTH = ['bayi', 'remaja', 'dewasa'] as const
const GROWTH_SIZE = [100, 120, 132]

function Scene({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className={styles.scene}>
        <Logo size="lg" className={styles.pop} />
        <CatPile label={t.welcome.catAlt} scale={0.8} />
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
          <span lang="ja" className={cx(styles.goal, styles.pop)} style={delay(1750)}>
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
  const [index, setIndex] = useState(() => (localeService.resume === RESUME ? LANGUAGE + 1 : 0))
  const [locale, setLocale] = useState<Locale>(localeService.locale)
  const [chosen, setChosen] = useState<MascotId | null>(null)
  const [busy, setBusy] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const adopting = index === ADOPT
  const choosing = index === LANGUAGE

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [index])

  const adopt = async () => {
    if (!chosen) return
    setBusy(true)
    await progressService.setMascot(chosen)
    navigate('/onboarding', { replace: true })
  }

  const chooseLanguage = () => {
    if (locale === localeService.locale) setIndex(LANGUAGE + 1)
    else localeService.set(locale, RESUME)
  }

  return (
    <main className={styles.screen}>
      <header className={styles.top}>
        <IconButton
          icon="chevronLeft"
          label={t.intro.back}
          onClick={() => (index === 0 ? navigate('/mulai') : setIndex(index - 1))}
        />
        <div className={styles.dots} role="img" aria-label={t.intro.progress(index + 1, STEPS)}>
          {Array.from({ length: STEPS }, (_, dot) => (
            <span key={dot} className={cx(dot <= index && styles.dotOn)} />
          ))}
        </div>
        {index > LANGUAGE && !adopting ? (
          <button type="button" className={styles.skip} onClick={() => setIndex(ADOPT)}>
            {t.intro.skip}
          </button>
        ) : (
          <span className={styles.skipSpace} />
        )}
      </header>

      {choosing ? (
        <section className={styles.language}>
          <div className={styles.text}>
            <h1 ref={title} tabIndex={-1} className={styles.title}>
              {t.language.question[localeService.locale]}
            </h1>
            <p className={styles.body} lang={otherLocale}>
              {t.language.question[otherLocale]}
            </p>
          </div>
          <div className={styles.languages} role="radiogroup" aria-label={t.language.label}>
            {LOCALES.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={locale === option}
                lang={option}
                className={cx(styles.card, styles.languageCard, locale === option && styles.cardOn)}
                onClick={() => setLocale(option)}
              >
                <span className={styles.languageCode} aria-hidden="true">
                  {t.language.short[option]}
                </span>
                <span className={styles.languageText}>
                  <span className={styles.languageName}>{t.language.names[option]}</span>
                  <span className={styles.languageDetail}>{t.language.details[option]}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : !adopting ? (
        <section key={index} className={styles.slide}>
          <Scene index={slideOf(index)} />
          <div className={styles.text}>
            {t.intro.slides[slideOf(index)]?.badge && (
              <span className={styles.badge}>
                <Icon name="book" size={16} />
                {t.intro.slides[slideOf(index)]?.badge}
              </span>
            )}
            <h1 ref={title} tabIndex={-1} className={styles.title}>
              {t.intro.slides[slideOf(index)]?.title}
            </h1>
            <p className={styles.body}>{t.intro.slides[slideOf(index)]?.body}</p>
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
                  onClick={() => setChosen(mascot)}
                >
                  <Cat
                    mascot={mascot}
                    stage="remaja"
                    mood={selected ? 'happy' : 'idle'}
                    size={84}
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
          <p className={styles.detail} aria-hidden="true">
            {chosen ? t.mascots[chosen].body : t.intro.adoptHint}
          </p>
          <p className={styles.note}>{t.intro.adoptNote}</p>
        </section>
      )}

      <footer className={styles.foot}>
        {adopting ? (
          <Button block disabled={!chosen} loading={busy} onClick={adopt}>
            {chosen ? t.intro.adopt(t.mascots[chosen].name) : t.intro.adoptTitle}
          </Button>
        ) : (
          <Button
            block
            onClick={choosing ? chooseLanguage : () => setIndex(index + 1)}
            autoFocus={index === 0}
          >
            {t.intro.next}
          </Button>
        )}
      </footer>
    </main>
  )
}
