import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import clipBackdrop from '@/assets/kota/tiba-latar.jpg'
import clipTrain from '@/assets/kota/tiba-kereta.png'
import hiroshimaArt from '@/assets/kota/hiroshima.svg'
import okayamaArt from '@/assets/kota/okayama.jpg'
import { Button, Cat } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import type { CityMeta } from '@/domain/content'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService, progressService } from '@/services'
import { t } from '@/strings'
import { StationSign } from '../home/CityBoard'
import styles from './CityArrival.module.css'

const ART: Record<string, string> = {
  hiroshima: hiroshimaArt,
  okayama: okayamaArt,
  kobe: okayamaArt,
}

type Step = 'rush' | 'sign' | 'stamp' | 'done'

/**
 * Tiba di kota berikutnya: Shinkansen melaju masuk, papan nama stasiun muncul, lalu cap stasiun kota itu
 * tercetak. Kota pertama memakai rangkaian jalan-jalan yang lebih panjang di `Arrival`.
 */
export function CityArrival({ city, next }: { city: CityMeta; next: string }) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const [calm] = useState(reducedMotion)
  const [step, setStep] = useState<Step>(calm ? 'done' : 'rush')
  const [fact, setFact] = useState(0)
  const facts = t.cityArrival.facts[city.id] ?? []
  const timers = useRef<number[]>([])
  const today = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  })

  useEffect(() => {
    const pending = timers.current
    audioService.startMusic()
    if (calm) return () => audioService.stopMusic()
    const later = (ms: number, fn: () => void) => pending.push(window.setTimeout(fn, ms))
    later(3000, () => setStep('sign'))
    later(4300, () => setStep('stamp'))
    later(5200, () => setStep('done'))
    return () => {
      for (const id of pending) window.clearTimeout(id)
      audioService.stopMusic()
    }
  }, [calm])

  const skip = () => {
    for (const id of timers.current) window.clearTimeout(id)
    timers.current = []
    setStep('done')
  }

  const start = async () => {
    await progressService.markArrival(city.id)
    navigate(next, { replace: true, state })
  }

  const signed = step !== 'rush'
  const stamped = step === 'stamp' || step === 'done'
  return (
    <main className={styles.root}>
      <div className={styles.view}>
        <div className={cx(styles.layer, signed && styles.layerOff)}>
          <img className={styles.fill} src={clipBackdrop} alt="" />
          <div className={cx(styles.rush, calm && styles.still)}>
            <img className={styles.fill} src={clipTrain} alt="" />
          </div>
        </div>
        <div className={cx(styles.layer, styles.city, signed && styles.cityOn)}>
          {ART[city.id] && <img className={styles.fill} src={ART[city.id]} alt="" />}
        </div>
        {signed && (
          <div className={styles.board}>
            <div className={styles.sign}>
              <StationSign city={city} />
            </div>
            {stamped && (
              <div
                className={styles.stamp}
                role="img"
                aria-label={`${t.cityArrival.stamp}: ${city.name}`}
              >
                <span className={styles.stampKanji} lang="ja">
                  <KanjiRuby text={city.kanji} kana={city.kana} />
                </span>
                <span className={styles.stampLine}>{city.name.toUpperCase()}</span>
                <span className={styles.stampDate} lang="ja">
                  {today}
                </span>
              </div>
            )}
            {step === 'done' && facts.length > 0 && (
              <button
                type="button"
                className={styles.fact}
                aria-live="polite"
                onClick={() => setFact((current) => (current + 1) % facts.length)}
              >
                <span className={styles.factHead}>
                  <b>{t.cityArrival.factLabel}</b>
                  <span aria-label={t.cityArrival.nextFact}>
                    {fact + 1}/{facts.length} ›
                  </span>
                </span>
                <span key={fact} className={styles.factText}>
                  {facts[fact]}
                </span>
              </button>
            )}
            {stamped && (
              <span className={styles.cat}>
                <Cat mood="cheer" size="100%" label="" />
              </span>
            )}
          </div>
        )}
        {step !== 'done' && (
          <button type="button" className={styles.skip} onClick={skip}>
            {t.cityArrival.skip}
          </button>
        )}
      </div>
      <section className={styles.panel}>
        <h1 className={styles.title}>
          {step === 'done' ? t.cityArrival.title(city.name) : t.cityArrival.waiting(city.name)}
        </h1>
        <p className={styles.hint}>{step === 'done' ? t.cityArrival.body(city.name) : ' '}</p>
        <Button block onClick={() => void start()} disabled={step !== 'done'}>
          {t.cityArrival.start}
        </Button>
      </section>
    </main>
  )
}
