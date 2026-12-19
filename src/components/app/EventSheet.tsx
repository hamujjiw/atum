import { BottomSheet, Button, Cat, Icon } from '@/components/ui'
import { EVENT_TASKS, type EventProgress } from '@/domain/seasonalEvent'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { progressService } from '@/services'
import { t } from '@/strings'
import { eventCopy } from './eventCopy'
import styles from './EventSheet.module.css'

export function EventSheet({
  open,
  onClose,
  progress,
}: {
  open: boolean
  onClose: () => void
  progress: EventProgress
}) {
  const copy = eventCopy()
  const worn = useAppState().user?.closet?.wear
  const setId = progress.event.rewardSet
  const isWearing = worn === setId
  const ratio = Math.max(0, Math.min(1, progress.points / Math.max(1, progress.target)))
  const progressText = progress.unlocked
    ? copy.pointsUnlocked(progress.points, progress.target)
    : copy.pointsLabel(progress.points, progress.target)

  const wearNow = async () => {
    await progressService.setWear(setId)
    onClose()
  }

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={
        <>
          {copy.titlePrefix} <span lang="ja">{copy.titleJp}</span>
        </>
      }
      footer={
        progress.unlocked ? (
          isWearing ? (
            <Button block variant="secondary" onClick={onClose}>
              {copy.wearing}
            </Button>
          ) : (
            <Button block onClick={() => void wearNow()}>
              {copy.wearNow}
            </Button>
          )
        ) : (
          <Button block onClick={onClose}>
            {copy.close}
          </Button>
        )
      }
    >
      <div className={styles.body} data-event-sheet>
        <div className={styles.hero}>
          <Cat wear={setId} mood="happy" expression="starry" size={104} animated={false} label="" />
          <div className={styles.heroText}>
            <span className={styles.until}>{copy.until}</span>
            <strong className={styles.setName}>
              {t.sets[setId].name} · <span lang="ja">{copy.titleJp}</span>
            </strong>
            <span className={styles.subtitle}>{copy.sheetSubtitle}</span>
          </div>
        </div>

        <div className={styles.progress}>
          <div className={styles.progressHead}>
            <strong>{progressText}</strong>
            <span className={styles.ratio}>
              {progress.points}/{progress.target}
            </span>
          </div>
          <div
            className={styles.track}
            role="progressbar"
            aria-valuenow={progress.points}
            aria-valuemin={0}
            aria-valuemax={progress.target}
            aria-label={progressText}
          >
            <span className={styles.fill} style={{ width: `${Math.round(ratio * 100)}%` }} />
          </div>
          <p className={styles.note}>{copy.dailyCapNote}</p>
        </div>

        <div className={styles.section}>
          <h3 className={styles.heading}>
            {copy.todayHeading} ({progress.todayDone}/{progress.todayTotal})
          </h3>
          <ul className={styles.list}>
            {EVENT_TASKS.map((task) => {
              const done = progress.todayTasks[task]
              return (
                <li key={task} className={cx(styles.item, done && styles.itemDone)}>
                  <span className={styles.check} aria-hidden="true">
                    {done && <Icon name="check" size={14} strokeWidth={3} />}
                  </span>
                  <span className={styles.itemText}>
                    {copy.taskFull[task]}
                    <span className="sr-only">, {done ? copy.statusDone : copy.statusTodo}</span>
                  </span>
                  <span className={styles.point}>+1</span>
                </li>
              )
            })}
          </ul>
        </div>

        <p className={styles.returns}>{copy.returnsNote}</p>
      </div>
    </BottomSheet>
  )
}
