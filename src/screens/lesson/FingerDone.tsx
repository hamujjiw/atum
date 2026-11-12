import { KobanAmount } from '@/components/app/KobanIcon'
import { Button, Cat } from '@/components/ui'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import { useKoban } from '@/hooks/useCloset'
import { useCountUp } from '@/hooks/useCountUp'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings'
import styles from './FingerDone.module.css'
import lesson from './Lesson.module.css'

/** Angka koban mulai menghitung naik setelah jari paw menyala. */
const COUNT_AT = 900
const COUNT_MS = 1400

interface FingerDoneProps {
  unitCode: string
  lessonTitle: string
  /** Urutan jari yang baru selesai, mulai dari 0. */
  finger: number
  /** Jari mana saja di unit ini yang sudah selesai, dari kiri ke kanan. */
  done: boolean[]
  /** Koban yang didapat dari semua sesi jari ini (1 XP = 1 koban). */
  kobanGained: number
  onContinue: () => void
}

/** Layar setelah satu jari paw (satu pelajaran) selesai: koban yang baru didapat menghitung naik ke saldo. */
export function FingerDone({
  unitCode,
  lessonTitle,
  finger,
  done,
  kobanGained,
  onContinue,
}: FingerDoneProps) {
  useScrollTop()
  const koban = useKoban()
  const shown = useCountUp(koban, COUNT_AT, COUNT_MS, Math.max(0, koban - kobanGained))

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
              {t.koban.gain(kobanGained)}
            </span>
          </div>
          <span className={styles.stage}>{t.fingerDone.total}</span>
          <KobanAmount className={styles.numbers} size={20}>
            {t.koban.amount(shown)}
          </KobanAmount>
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
