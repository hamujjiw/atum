import { Fragment, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { Button, Cat, ChoiceButton, Jp } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { citiesOf, HIDDEN_CITIES } from '@/domain/city'
import { BEGINNER_PAW_PATH } from '@/domain/kanaGate'
import type { PlacementLevel } from '@/domain/cityPlacement'
import type { CityMeta } from '@/domain/content'
import { progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { FlowHero } from './FlowHero'
import styles from './Onboarding.module.css'

const routeCities = citiesOf(course).filter(({ id }) => !HIDDEN_CITIES.includes(id))

function CityName({ city }: { city: CityMeta }) {
  return (
    <Jp className={styles.cityName}>
      <KanjiRuby text={city.kanji} kana={city.kana} />
    </Jp>
  )
}

/** Level yang kotanya sudah dibuka; N2 ikut begitu `N2_RELEASED` menyala. */
const levels = (['N5', 'N4', 'N3', 'N2'] as const).filter((level) =>
  routeCities.some((city) => city.jlptLevel === level),
)

/** Pilihan level satu layar, dipakai setelah lulus kana dan sebelum tes penempatan dari Pilih kota atau Pengaturan. */
export function LevelChoice({
  title,
  options = levels,
  onContinue,
  secondary,
}: {
  title: string
  options?: readonly PlacementLevel[]
  onContinue: (level: PlacementLevel) => void
  secondary?: (level: PlacementLevel) => ReactNode
}) {
  const [selected, select] = useState<PlacementLevel>(options[0] ?? 'N5')
  return (
    <main className={styles.screen}>
      <FlowHero title={title}>
        <Cat mood="idle" size="var(--flow-cat)" tight label="" />
      </FlowHero>
      <div className={styles.body} data-step="level">
        <div className={styles.levelChoices} role="group" aria-labelledby="judul-langkah">
          {options.map((level) => {
            const stops = routeCities.filter((city) => city.jlptLevel === level)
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
      <div className={styles.foot}>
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
  const placement = (shortcut?: PlacementLevel) => {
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
