import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { Segmented } from '@/components/app/Segmented'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { CAFE_CHECK_PATH, CAFE_PATH, cafeAvailable, cafeCheckReady } from '@/domain/cafe'
import { citiesOf, cityOfStage, FIRST_CITY } from '@/domain/city'
import { allMapPaws, inPawMapCity, pawCityOf, unitDone } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useNow } from '@/hooks/useNow'
import { course, storyOf } from '@/services/local/contentService'
import { t } from '@/strings'

const courseCities = citiesOf(course)
const cityMeta = (id: string) => courseCities.find((entry) => entry.id === id)
const storyCityOf = (unitId: string) => {
  const pawCity = pawCityOf(unitId)
  if (pawCity) return pawCity
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return stage ? cityOfStage(course, stage) : FIRST_CITY
}

export function ActivitiesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { progress, user } = useAppState()
  const now = useNow()
  const navigate = useNavigate()
  const admin = useAdmin()
  const cafe = admin || cafeAvailable(course, progress)
  const stories = useMemo(
    () =>
      [...course.stages.flatMap((stage) => stage.units), ...allMapPaws].flatMap(({ id }) => {
        const story = storyOf(id)
        return story && inPawMapCity(course, id) && (admin || unitDone(course, progress, id))
          ? [{ story, cityId: storyCityOf(story.unit) }]
          : []
      }),
    [admin, progress],
  )
  const storyCities = useMemo(() => {
    const ids = new Set(stories.map(({ cityId }) => cityId))
    return courseCities
      .filter((entry) => ids.has(entry.id))
      .map((entry) => ({ value: entry.id, label: entry.name, level: entry.jlptLevel ?? '' }))
  }, [stories])
  const levels = useMemo(
    () =>
      [...new Set(storyCities.map(({ level }) => level).filter(Boolean))].sort(
        (a, b) => Number(b.slice(1)) - Number(a.slice(1)),
      ),
    [storyCities],
  )
  const [selectedCity, setSelectedCity] = useState<string | null>(null)
  const defaultCity =
    (user?.settings.city && storyCities.some((entry) => entry.value === user.settings.city)
      ? user.settings.city
      : storyCities.at(-1)?.value) ?? FIRST_CITY
  const activeCity =
    selectedCity && storyCities.some((entry) => entry.value === selectedCity)
      ? selectedCity
      : defaultCity
  const activeLevel = cityMeta(activeCity)?.jlptLevel ?? ''
  const levelCities = activeLevel
    ? storyCities.filter((entry) => entry.level === activeLevel)
    : storyCities
  const visibleStories =
    storyCities.length > 1 ? stories.filter(({ cityId }) => cityId === activeCity) : stories

  return (
    <BottomSheet open={open} onClose={onClose} title={t.activities.title}>
      <div className={page.page}>
        {cafe && (
          <Button
            variant="secondary"
            block
            icon={<Icon name="chat" />}
            onClick={() => navigate(CAFE_PATH)}
          >
            {t.cafe.practiceTitle}
          </Button>
        )}
        {cafe && (admin || cafeCheckReady(progress, now)) && (
          <Button variant="secondary" block onClick={() => navigate(CAFE_CHECK_PATH)}>
            {t.cafe.delayedTitle}
          </Button>
        )}
        {storyCities.length > 1 && (
          <div>
            {levels.length > 1 && activeLevel && (
              <Segmented
                label={t.city.levelPickerTitle}
                value={activeLevel}
                options={levels.map((label) => ({ value: label, label }))}
                onChange={(nextLevel) => {
                  const next = storyCities.find((entry) => entry.level === nextLevel)?.value
                  if (next) setSelectedCity(next)
                }}
              />
            )}
            {levelCities.length > 1 && (
              <Segmented
                label={t.city.pickerTitle}
                value={activeCity}
                options={levelCities.map(({ value, label }) => ({ value, label }))}
                onChange={setSelectedCity}
                variant="chips"
              />
            )}
          </div>
        )}
        {visibleStories.map(({ story }) => (
          <Button
            key={story.unit}
            variant="secondary"
            block
            icon={<Icon name="book" />}
            onClick={() => navigate(`/cerita/${story.unit}`)}
          >
            {story.title}
          </Button>
        ))}
        {!cafe && stories.length === 0 && <p className={page.small}>{t.activities.locked}</p>}
      </div>
    </BottomSheet>
  )
}
