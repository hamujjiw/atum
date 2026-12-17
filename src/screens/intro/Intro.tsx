import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router'
import { CatLooks } from '@/components/app/CatLooks'
import { CatPile } from '@/components/app/CatPile'
import { Button, Cat, Icon, IconButton, Jp, Logo } from '@/components/ui'
import { cleanCatName, STARTER_LOOK, type CatLook } from '@/domain/catLook'
import { DEFAULT_MASCOT, type MascotId } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { LOCALES, localeService, progressService, type Locale } from '@/services'
import { ensureVoiceBuckets } from '@/services/local/voicePack'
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

function Scene({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className={cx(styles.scene, styles.welcomeScene)}>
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
          <span className={styles.wordMeaning}>{t.intro.wordMeaning}</span>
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
                { ...delay(order * 180), '--x': `${(order % 2) * 56 - 28}px` } as CSSProperties
              }
            >
              <Icon name="map" size={46} />
            </span>
          ))}
          <span lang="ja" className={cx(styles.goal, styles.pop)} style={delay(780)}>
            {t.intro.goal}
          </span>
        </div>
      </div>
    )
  }
  return (
    <div className={styles.scene}>
      <div className={styles.buddy} aria-hidden="true">
        <span className={styles.pop}>
          <Cat mascot="atum" mood="happy" size="var(--buddy-size)" label="" />
        </span>
      </div>
    </div>
  )
}

/** Pengenalan singkat untuk pengguna baru, diakhiri memilih kucing yang diadopsi. */
export function Intro() {
  const navigate = useNavigate()
  const [index, setIndex] = useState(() => (localeService.resume === RESUME ? LANGUAGE + 1 : 0))
  const [locale, setLocale] = useState<Locale>(localeService.locale)
  const [mascot, setMascot] = useState<MascotId>(DEFAULT_MASCOT)
  const [busy, setBusy] = useState(false)
  const [look, setLook] = useState<CatLook>(STARTER_LOOK)
  const [catName, setCatName] = useState(
    () => t.look.names[Math.floor(Math.random() * t.look.names.length)] ?? '',
  )
  const title = useRef<HTMLHeadingElement>(null)
  const adopting = index === ADOPT
  const choosing = index === LANGUAGE

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [index])

  // Hangatkan ember indeks suara inti (kana + penempatan) saat pengguna membaca perkenalan (/kenalan),
  // bukan di /mulai, agar saat masuk tahap Kana indeksnya sudah siap.
  useEffect(() => {
    const warm = () => {
      void ensureVoiceBuckets(['core'])
    }
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(warm, { timeout: 2000 })
      return () => window.cancelIdleCallback(handle)
    }
    const handle = window.setTimeout(warm, 300)
    return () => window.clearTimeout(handle)
  }, [])

  const named = cleanCatName(catName)
  const adopt = async () => {
    if (!named) return
    setBusy(true)
    await progressService.setMascot(mascot)
    await progressService.setCatLook(look, catName)
    navigate('/onboarding', { replace: true })
  }

  const chooseLanguage = () => {
    if (locale === localeService.locale) setIndex(LANGUAGE + 1)
    else localeService.set(locale, RESUME)
  }

  return (
    <main className={cx(styles.screen, adopting && styles.fixed)}>
      <header className={cx(styles.top, adopting && styles.creatorTop)}>
        <IconButton
          icon="chevronLeft"
          label={t.intro.back}
          onClick={() => (index === 0 ? navigate('/mulai') : setIndex(index - 1))}
        />
        {adopting ? (
          <>
            <h1 ref={title} tabIndex={-1} className={styles.creatorTitle}>
              {t.look.title}
            </h1>
            <span
              className={styles.creatorProgress}
              aria-label={t.intro.progress(index + 1, STEPS)}
            >
              {index + 1}/{STEPS}
            </span>
          </>
        ) : (
          <div className={styles.dots} role="img" aria-label={t.intro.progress(index + 1, STEPS)}>
            {Array.from({ length: STEPS }, (_, dot) => (
              <span key={dot} className={cx(dot <= index && styles.dotOn)} />
            ))}
          </div>
        )}
        {index > LANGUAGE && !adopting ? (
          <button type="button" className={styles.skip} onClick={() => setIndex(ADOPT)}>
            {t.intro.skip}
          </button>
        ) : !adopting ? (
          <span className={styles.skipSpace} />
        ) : null}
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
                <span className={styles.languageName}>{t.language.names[option]}</span>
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
        <section className={cx(styles.adopt, styles.styling)}>
          <CatLooks
            mascot={mascot}
            look={look}
            name={catName}
            onLook={setLook}
            onName={setCatName}
            onMascot={setMascot}
          />
        </section>
      )}

      <footer className={styles.foot}>
        {adopting ? (
          <Button block disabled={!named} loading={busy} onClick={() => void adopt()}>
            {named ? t.intro.adopt(named) : t.look.nameFirst}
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
