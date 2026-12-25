import { Fragment, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, Card, Cat, ChoiceButton, Icon, Jp } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { citiesOf, HIDDEN_CITIES, isUpcomingLevel } from '@/domain/city'
import { BEGINNER_PAW_PATH } from '@/domain/kanaGate'
import type { CityMeta } from '@/domain/content'
import { useAdmin } from '@/hooks/useAdmin'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { CitySkyline } from '../home/CityBoard'
import styles from './Onboarding.module.css'

const cities = citiesOf(course)
const routeCities = cities.filter(({ id }) => !HIDDEN_CITIES.includes(id))
const levels = ['N5', 'N4', 'N3'] as const
const routeLevels = ['N5', 'N4', 'N3', 'N2'] as const

function CityName({ city }: { city: CityMeta }) {
  return (
    <Jp className={styles.cityName}>
      <KanjiRuby text={city.kanji} kana={city.kana} />
    </Jp>
  )
}

export function OnboardingRoute({ skipKana = false }: { skipKana?: boolean } = {}) {
  const admin = useAdmin()
  const visibleCities = (admin ? cities : routeCities).filter(
    (city) => !isUpcomingLevel(city.jlptLevel ?? ''),
  )
  const activeLevels = routeLevels
    .map((level) => ({ level, stops: visibleCities.filter((city) => city.jlptLevel === level) }))
    .filter(({ stops }) => stops.length > 0)
  const comingLevels = routeLevels.filter(
    (level) => !activeLevels.some((entry) => entry.level === level),
  )

  return (
    <>
      <h1 id="judul-langkah" className={styles.title}>
        {t.onboarding.routeTitle}
      </h1>
      <ol className={styles.route} role="list" aria-labelledby="judul-langkah">
        <li className={styles.startStop}>
          <Card className={cx(styles.station, styles.kanaStation)}>
            <Jp className={styles.kanaMark}>あ ア</Jp>
            <span className={styles.stationName}>{t.onboarding.routeKana}</span>
            <span className={styles.kanaPill}>
              {skipKana ? t.onboarding.routeKanaTest : t.onboarding.routeBasics}
            </span>
          </Card>
        </li>
        {activeLevels.map(({ level, stops }) => (
          <li key={level}>
            <Card className={styles.station}>
              <span className={styles.skylineWrap} aria-hidden="true">
                <CitySkyline city={stops[0]!.id} />
              </span>
              <span className={styles.stationCopy}>
                <span className={styles.stationName}>{`JLPT ${level}`}</span>
                <span className={styles.stationCities}>
                  {stops.map((city) => city.name).join(', ')}
                </span>
              </span>
            </Card>
          </li>
        ))}
        {comingLevels.map((level) => (
          <li key={level} className={styles.futureStop}>
            <Card className={cx(styles.station, styles.futureStation)}>
              <span aria-hidden="true" className={styles.futurePeek}>
                <Cat mascot="atum" host face animated={false} size="100%" label="" />
              </span>
              <span className={styles.futureCenter}>
                <Icon name="lock" size={16} className={styles.futureLock} />
                <span className={styles.futureLabel}>{t.onboarding.routeComingSoon}</span>
              </span>
              <span className={styles.futureLevel}>{level}</span>
            </Card>
          </li>
        ))}
      </ol>
    </>
  )
}

type LevelName = (typeof levels)[number]

/** Pilihan level satu layar, dipakai setelah lulus kana dan sebelum tes penempatan dari Pilih kota atau Pengaturan. */
export function LevelChoice({
  title,
  options = levels,
  onContinue,
  secondary,
}: {
  title: string
  options?: readonly LevelName[]
  onContinue: (level: LevelName) => void
  secondary?: (level: LevelName) => ReactNode
}) {
  const [selected, select] = useState<LevelName>(options[0] ?? 'N5')
  return (
    <main className={styles.screen}>
      <div className={styles.body}>
        <h1 className={styles.title} id="kana-level-title">
          {title}
        </h1>
        <div className={styles.levelChoices} role="group" aria-labelledby="kana-level-title">
          {options.map((level) => {
            const stops = routeCities.filter((city) => city.jlptLevel === level)
            if (!stops.length) return null
            return (
              <ChoiceButton
                key={level}
                state={selected === level ? 'selected' : 'idle'}
                aria-label={`${level}: ${stops.map((city) => city.name).join(', ')}`}
                onClick={() => select(level)}
              >
                <span className={styles.levelOption}>
                  <span className={styles.jlpt}>{level}</span>
                  <span className={styles.levelCities}>
                    {stops.map((city, index) => (
                      <Fragment key={city.id}>
                        {index > 0 && (
                          <span className={styles.levelCitySeparator} lang="ja" aria-hidden="true">
                            、
                          </span>
                        )}
                        <CityName city={city} />
                      </Fragment>
                    ))}
                  </span>
                </span>
              </ChoiceButton>
            )
          })}
        </div>
      </div>
      <div className={cx(styles.foot, styles.levelFoot)}>
        <Button block onClick={() => onContinue(selected)}>
          {t.common.continue}
        </Button>
        {secondary?.(selected)}
      </div>
    </main>
  )
}

export function KanaLevelChoice() {
  const navigate = useNavigate()
  const placement = (shortcut?: 'N4' | 'N3') => {
    if (!shortcut) progressService.chooseKanaStart()
    navigate('/tes', {
      replace: true,
      state: { fromKanaLevelChoice: true, kanaShortcut: shortcut },
    })
  }
  return (
    <LevelChoice
      title={t.onboarding.levelTitle}
      onContinue={(level) => {
        if (level !== 'N5') {
          placement(level)
          return
        }
        progressService.chooseKanaStart()
        navigate(BEGINNER_PAW_PATH, { replace: true })
      }}
      secondary={(level) =>
        level === 'N5' && (
          <Button block variant="ghost" onClick={() => placement()}>
            {t.kanaGate.findLevel}
          </Button>
        )
      }
    />
  )
}
