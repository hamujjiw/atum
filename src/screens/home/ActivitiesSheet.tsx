import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { CAFE_CHECK_PATH, CAFE_PATH, cafeAvailable, cafeCheckReady } from '@/domain/cafe'
import { allMapPaws, inPawMapCity, unitDone } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useNow } from '@/hooks/useNow'
import { course, storyOf } from '@/services/local/contentService'
import { t } from '@/strings'
import { useNavigate } from 'react-router'

export function ActivitiesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { progress } = useAppState()
  const now = useNow()
  const navigate = useNavigate()
  const admin = useAdmin()
  const cafe = admin || cafeAvailable(course, progress)
  const stories = [...course.stages.flatMap((stage) => stage.units), ...allMapPaws].flatMap(
    ({ id }) => {
      const story = storyOf(id)
      return story && inPawMapCity(course, id) && (admin || unitDone(course, progress, id))
        ? [story]
        : []
    },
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
