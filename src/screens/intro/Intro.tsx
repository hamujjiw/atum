import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { CatLooks } from '@/components/app/CatLooks'
import { CatPile } from '@/components/app/CatPile'
import { Button, ChoiceButton } from '@/components/ui'
import { cleanCatName, STARTER_LOOK, type CatLook } from '@/domain/catLook'
import { DEFAULT_MASCOT, type MascotId } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { LOCALES, localeService, progressService, type Locale } from '@/services'
import { ensureVoiceBuckets } from '@/services/local/voicePack'
import { t } from '@/strings'
import { FlowHero, FlowProgress } from '../onboarding/FlowHero'
import styles from './Intro.module.css'

/** Pilih bahasa, lalu buat kucing; empat langkah berikutnya di Onboarding. */
const ADOPT = 1
/** Penanda supaya perkenalan berlanjut setelah halaman dimuat ulang karena bahasa diganti. */
const RESUME = 'kenalan'
const otherLocale = LOCALES.find((locale) => locale !== localeService.locale) ?? 'en'
/** Pengenalan singkat untuk pengguna baru, diakhiri memilih kucing yang diadopsi. */
export function Intro() {
  const navigate = useNavigate()
  const [index, setIndex] = useState(() => (localeService.resume === RESUME ? ADOPT : 0))
  const [locale, setLocale] = useState<Locale>(localeService.locale)
  const [mascot, setMascot] = useState<MascotId>(DEFAULT_MASCOT)
  const [busy, setBusy] = useState(false)
  const [look, setLook] = useState<CatLook>(STARTER_LOOK)
  const [catName, setCatName] = useState(
    () => t.look.names[Math.floor(Math.random() * t.look.names.length)] ?? '',
  )
  const title = useRef<HTMLHeadingElement>(null)
  const adopting = index === ADOPT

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
    if (locale === localeService.locale) {
      localeService.confirm()
      setIndex(ADOPT)
    } else localeService.set(locale, RESUME)
  }

  return (
    <main className={cx(styles.screen, adopting ? styles.fixed : styles.flow)}>
      {adopting ? (
        <>
          <div className={styles.creatorTop}>
            <FlowProgress step={2} onBack={() => setIndex(0)} />
          </div>
          <h1 ref={title} tabIndex={-1} className={styles.creatorTitle}>
            {t.look.title}
          </h1>
          <section className={styles.styling}>
            <CatLooks
              mascot={mascot}
              look={look}
              name={catName}
              onLook={setLook}
              onName={setCatName}
              onMascot={setMascot}
            />
          </section>
        </>
      ) : (
        <>
          <FlowHero
            step={1}
            onBack={() => navigate('/mulai')}
            title={t.language.question[localeService.locale]}
            note={t.language.question[otherLocale]}
            noteLang={otherLocale}
          >
            <div className={styles.pile}>
              <CatPile label={t.welcome.catAlt} scale={0.62} />
            </div>
          </FlowHero>
          <div className={styles.languages} role="radiogroup" aria-label={t.language.label}>
            {LOCALES.map((option) => (
              <ChoiceButton
                key={option}
                role="radio"
                aria-checked={locale === option}
                lang={option}
                state={locale === option ? 'selected' : 'idle'}
                onClick={() => setLocale(option)}
              >
                {t.language.names[option]}
              </ChoiceButton>
            ))}
          </div>
        </>
      )}

      <footer className={styles.foot}>
        {adopting ? (
          <Button block disabled={!named} loading={busy} onClick={() => void adopt()}>
            {named ? t.intro.adopt(named) : t.look.nameFirst}
          </Button>
        ) : (
          <Button block onClick={chooseLanguage} autoFocus>
            {t.intro.next}
          </Button>
        )}
      </footer>
    </main>
  )
}
