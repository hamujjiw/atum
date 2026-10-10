import { useEffect, useState } from 'react'
import { Button, Cat } from '@/components/ui'
import { PAW_PAD, PAW_TOES } from '@/components/ui/pawShape'
import { catGrowth, STAGE_LEVEL, type CatStage } from '@/domain/catGrowth'
import { useCountUp } from '@/hooks/useCountUp'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay, reducedMotion } from '@/lib/motion'
import { formatNumber, t } from '@/strings/id'
import styles from './FingerDone.module.css'
import lesson from './Lesson.module.css'

/** Cincin mulai terisi setelah jari paw menyala, lalu angka XP ikut menghitung naik. */
const FILL_AT = 900
const FILL_MS = 1400
const RING = 208
const STROKE = 14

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
  /** Bentuk kucing sekarang, supaya kucing pengguna lama tidak tampil mengecil. */
  stage?: CatStage
  onContinue: () => void
}

/** Layar setelah satu jari paw (satu pelajaran) selesai: XP mengisi cincin pertumbuhan kucing. */
export function FingerDone({
  unitCode,
  lessonTitle,
  finger,
  done,
  xpTotal,
  xpGained,
  stage,
  onContinue,
}: FingerDoneProps) {
  useScrollTop()
  const growth = catGrowth(xpTotal, stage)
  const floor = growth.levelFrom
  const ceiling = growth.levelTo
  // Kalau kucing naik level di tengah jari ini, cincin level baru mulai dari kosong.
  const leveled = xpTotal - xpGained < floor
  const startXp = Math.max(floor, xpTotal - xpGained)
  const from = (startXp - floor) / Math.max(1, ceiling - floor)
  const to = growth.progressToLevel
  const [fill, setFill] = useState(() => (reducedMotion() ? to : from))
  const shown = useCountUp(xpTotal, FILL_AT, FILL_MS, startXp)

  useEffect(() => {
    const timer = window.setTimeout(() => setFill(to), FILL_AT)
    return () => window.clearTimeout(timer)
  }, [to])

  const radius = (RING - STROKE) / 2
  const circumference = 2 * Math.PI * radius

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
          <div className={styles.ringWrap}>
            <svg
              width={RING}
              height={RING}
              viewBox={`0 0 ${RING} ${RING}`}
              className={styles.ring}
              role="progressbar"
              aria-label={t.cat.levelLabel(growth.level)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(to * 100)}
            >
              <circle
                cx={RING / 2}
                cy={RING / 2}
                r={radius}
                strokeWidth={STROKE}
                className={styles.track}
              />
              <circle
                cx={RING / 2}
                cy={RING / 2}
                r={radius}
                strokeWidth={STROKE}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - Math.max(0.001, fill))}
                transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
                className={styles.arc}
              />
            </svg>
            <span className={styles.cat}>
              <Cat stage={growth.stage} mood="happy" size={150} label="" />
            </span>
            <span className={cx(styles.gain, lesson.popIn)} style={delay(FILL_AT - 150)}>
              +{xpGained} XP
            </span>
          </div>
          <span className={styles.stage}>
            {leveled
              ? t.fingerDone.levelUp(growth.level)
              : `${t.cat.stageLong[growth.stage]} · ${t.cat.level(growth.level)}`}
          </span>
          <span className={styles.numbers}>
            {t.fingerDone.of(formatNumber(shown), formatNumber(ceiling))}
          </span>
          <span className={cx(styles.hint, lesson.rise)} style={delay(FILL_AT + FILL_MS)}>
            {t.cat.toNextLevel(formatNumber(growth.xpToLevel), growth.level + 1)}
            {growth.next &&
              ` · ${t.cat.stageAt(t.cat.stageLong[growth.next], STAGE_LEVEL[growth.next])}`}
          </span>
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
