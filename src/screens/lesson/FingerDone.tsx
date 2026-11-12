import { Button, Cat } from '@/components/ui'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import { useCountUp } from '@/hooks/useCountUp'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { formatNumber, t } from '@/strings'
import styles from './FingerDone.module.css'
import lesson from './Lesson.module.css'

/** Angka XP mulai menghitung naik setelah jari paw menyala. */
const COUNT_AT = 900
const COUNT_MS = 1400

interface FingerDoneProps {
  unitCode: string
  lessonTitle: string
  /** Urutan jari yang baru selesai, mulai dari 0. */
  finger: number
  /** Jari mana saja di unit ini yang sudah selesai, dari kiri ke kanan. */
  done: boolean[]
  xpTotal: number
  /** XP yang didapat dari semua sesi jari ini. */
  xpGained: number
  onContinue: () => void
}

/** Layar setelah satu jari paw (satu pelajaran) selesai: XP yang baru didapat menghitung naik ke total. */
export function FingerDone({
  unitCode,
  lessonTitle,
  finger,
  done,
  xpTotal,
  xpGained,
  onContinue,
}: FingerDoneProps) {
  useScrollTop()
  const shown = useCountUp(xpTotal, COUNT_AT, COUNT_MS, Math.max(0, xpTotal - xpGained))

  return (
    <div className={lesson.summary}>
      <div className={cx(lesson.summaryBody, styles.body)}>
        <svg viewBox="6 10 52 50" className={styles.paw} aria-hidden="true">
          {PAW_TOES.map((toe, index) => (
            <ellipse
              key={toe.cx}
              cx={toe.cx}
              cy={toe.cy}
              rx={toe.rx}
              ry={toe.ry}
              transform={`rotate(${toe.rotate} ${toe.cx} ${toe.cy})`}
              className={cx(
                done[index] ? styles.toeOn : styles.toeOff,
                index === finger && styles.toeNew,
              )}
            />
          ))}
          <path d={PAW_PAD} className={styles.toeOff} />
        </svg>

        <div className={cx(lesson.center, lesson.rise)} style={delay(250)}>
          <span className={styles.chip}>{t.fingerDone.chip(unitCode)}</span>
          <h1 className={lesson.display}>{t.fingerDone.title(finger + 1)}</h1>
          <p className={lesson.muted}>{lessonTitle}</p>
        </div>

        <div className={cx(styles.card, lesson.rise)} style={delay(450)}>
          <div className={styles.catWrap}>
            <Cat mood="happy" size={150} label="" />
            <span className={cx(styles.gain, lesson.popIn)} style={delay(COUNT_AT - 150)}>
              +{xpGained} XP
            </span>
          </div>
          <span className={styles.stage}>{t.fingerDone.total}</span>
          <span className={styles.numbers}>{t.fingerDone.xp(formatNumber(shown))}</span>
        </div>
      </div>
      <div className={cx(lesson.footer, lesson.rise)} style={delay(650)}>
        <Button block onClick={onContinue} autoFocus>
          {t.common.continue}
        </Button>
      </div>
    </div>
  )
}
