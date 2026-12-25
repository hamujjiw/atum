import { useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { BottomSheet, Button, Icon } from '@/components/ui'
import { CAFE_CHECK_PATH, CAFE_PATH, cafeAvailable, cafeCheckReady } from '@/domain/cafe'
import { chatCityOf, chatFor, chatKey, isChatUnlocked } from '@/domain/chat'
import { cityOfStage, FIRST_CITY } from '@/domain/city'
import { allMapPaws, inPawMapCity, isPawId, pawCityOf, unitDone } from '@/domain/pawMap'
import { storyKey } from '@/domain/story'
import { useOwnedProgress } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { useMascot } from '@/hooks/useMascot'
import { useNow } from '@/hooks/useNow'
import { contentService } from '@/services'
import { course, loadStories, storyTitleOf } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './ActivitiesSheet.module.css'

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
  const owned = useOwnedProgress()
  const mascot = useMascot()
  const now = useNow()
  const navigate = useNavigate()
  const admin = useAdmin()
  // Skrip mini "Pesan di kafe" hanya milik Fukuoka (f-u5), jadi tidak ditampilkan berulang di kota lain.
  const cafe = city === FIRST_CITY && (admin || cafeAvailable(course, progress))
  const chatScripts = useAsync(
    () => (open ? contentService.getChats() : Promise.resolve(null)),
    [open],
  )
  const chats = useMemo(() => {
    if (!chatScripts.data) return []
    return chatScripts.data
      .filter(
        (script) =>
          inPawMapCity(course, script.unit) &&
          chatCityOf(course, script.unit) === city &&
          (admin || isChatUnlocked(course, owned, script.unit)),
      )
      .map((script, index) => {
        const place = t.scenes[script.scene] ?? script.scene
        const label = isPawId(script.unit)
          ? `Paw ${Number(script.unit.slice(4))}`
          : t.activities.chatNumber(index + 1)
        const partner = chatFor(course, script.unit, mascot)?.partner
        return {
          unit: script.unit,
          title: t.activities.chatItem(label, place),
          partner: partner ? t.mascots[partner].name : '',
          done: progress.lessons[chatKey(script.unit)] !== undefined,
        }
      })
  }, [admin, chatScripts.data, city, mascot, owned, progress])

  const stories = useMemo(
    () =>
      [...course.stages.flatMap((stage) => stage.units), ...allMapPaws].flatMap(({ id }) => {
        const title = storyTitleOf(id)
        return title !== undefined &&
          inPawMapCity(course, id) &&
          storyCityOf(id) === city &&
          (admin || unitDone(course, owned, id) || progress.lessons[storyKey(id)] !== undefined)
          ? [{ unit: id, title }]
          : []
      }),
    [admin, city, owned, progress],
  )

  // Isi cerita diambil begitu daftarnya terlihat, supaya cerita langsung terbuka saat diketuk.
  const hasStories = open && stories.length > 0
  useEffect(() => {
    if (hasStories) loadStories().catch(() => undefined)
  }, [hasStories])

  const empty = !cafe && chats.length === 0 && stories.length === 0

  return (
    <BottomSheet open={open} onClose={onClose} title={t.activities.title}>
      <div className={styles.wrap}>
        {cafe && (
          <section className={styles.group} aria-label={t.activities.cafe}>
            <h3 className={styles.heading}>{t.activities.cafe}</h3>
            <Button
              variant="secondary"
              block
              className={styles.row}
              icon={<Icon name="chat" />}
              onClick={() => navigate(CAFE_PATH)}
            >
              {t.cafe.practiceTitle}
            </Button>
            {(admin || cafeCheckReady(progress, now)) && (
              <Button
                variant="secondary"
                block
                className={styles.row}
                icon={<Icon name="chat" />}
                onClick={() => navigate(CAFE_CHECK_PATH)}
              >
                {t.cafe.delayedTitle}
              </Button>
            )}
          </section>
        )}
        {chats.length > 0 && (
          <section className={styles.group} aria-label={t.activities.chats}>
            <h3 className={styles.heading}>{t.activities.chats}</h3>
            {chats.map((chat) => (
              <Button
                key={chat.unit}
                variant="secondary"
                block
                className={styles.row}
                icon={<Icon name="chat" />}
                onClick={() => navigate(`/ngobrol?unit=${chat.unit}`)}
              >
                <span className={styles.label}>{chat.title}</span>
                {chat.done ? (
                  <Icon name="check" size={18} strokeWidth={2.8} className={styles.done} />
                ) : (
                  chat.partner && <span className={styles.meta}>{chat.partner}</span>
                )}
              </Button>
            ))}
          </section>
        )}
        {stories.length > 0 && (
          <section className={styles.group} aria-label={t.activities.stories}>
            <h3 className={styles.heading}>{t.activities.stories}</h3>
            {stories.map((story) => {
              const done = progress.lessons[storyKey(story.unit)] !== undefined
              return (
                <Button
                  key={story.unit}
                  variant="secondary"
                  block
                  className={styles.row}
                  icon={<Icon name="book" />}
                  onClick={() => navigate(`/cerita/${story.unit}`)}
                >
                  <span className={styles.label}>{story.title}</span>
                  {done && (
                    <Icon name="check" size={18} strokeWidth={2.8} className={styles.done} />
                  )}
                </Button>
              )
            })}
          </section>
        )}
        {empty && <p className={page.small}>{t.activities.locked}</p>}
      </div>
    </BottomSheet>
  )
}
