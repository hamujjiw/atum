import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { CAFE_CHECK_PATH, CAFE_PATH, cafeAvailable, cafeCheckReady } from '@/domain/cafe'
import { cityOfStage, FIRST_CITY } from '@/domain/city'
import { allMapPaws, inPawMapCity, pawCityOf, unitDone } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useNow } from '@/hooks/useNow'
import { course, storyOf } from '@/services/local/contentService'
import { t } from '@/strings'

const storyCityOf = (unitId: string) => {
  const pawCity = pawCityOf(unitId)
  if (pawCity) return pawCity
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return stage ? cityOfStage(course, stage) : FIRST_CITY
}

export function ActivitiesSheet({
  open,
  onClose,
  city,
}: {
  open: boolean
  onClose: () => void
  city: string
}) {
  const { progress } = useAppState()
  const now = useNow()
  const navigate = useNavigate()
  const admin = useAdmin()
  const cafe = admin || cafeAvailable(course, progress)
  const stories = useMemo(
    () =>
      [...course.stages.flatMap((stage) => stage.units), ...allMapPaws].flatMap(({ id }) => {
        const story = storyOf(id)
        return story &&
          inPawMapCity(course, id) &&
          storyCityOf(story.unit) === city &&
          (admin || unitDone(course, progress, id))
          ? [story]
          : []
      }),
    [admin, city, progress],
  )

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
        {stories.map((story) => (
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
