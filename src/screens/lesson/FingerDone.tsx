import { KobanDaily } from '@/components/app/KobanDaily'
import { Button } from '@/components/ui'
import { useScrollTop } from '@/hooks/useScrollTop'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { t } from '@/strings'
import styles from './FingerDone.module.css'
import lesson from './Lesson.module.css'

interface FingerDoneProps {
  unitCode: string
  lessonTitle: string
  /** Urutan jari yang baru selesai, mulai dari 0. */
  finger: number
  /** Koban yang didapat sesi ini setelah dipotong jatah harian. */
  kobanGained: number
  /** Total koban hari ini setelah sesi ini. */
  kobanToday: number
  kobanBefore: number
  /** Ada koban harian yang terpotong batas. */
  kobanCapped: boolean
  /** XP sesi ini, ditampilkan kalau tidak ada koban (mengulang). */
  xp: number
  onContinue: () => void
  onCafe?: () => void
}

/**
 * Layar setelah satu jari paw (satu pelajaran) selesai: koban yang didapat dan bilah koban harian, diam (animasinya
 * sudah tampil di ringkasan sesi).
 * Pelajaran yang diulang tidak memberi koban, jadi barisnya tidak tampil dan hanya XP-nya yang disebut.
 */
export function FingerDone({
  unitCode,
  lessonTitle,
  finger,
  kobanGained,
  kobanToday,
  kobanBefore,
  kobanCapped,
  xp,
  onContinue,
  onCafe,
}: FingerDoneProps) {
  useScrollTop()
  const showKoban = kobanGained > 0 || kobanCapped

  return (
    <div className={lesson.summary}>
      <div className={cx(lesson.summaryBody, styles.body)}>
        <div className={cx(lesson.center, lesson.rise)} style={delay(100)}>
          <span className={styles.chip}>{t.fingerDone.chip(unitCode)}</span>
          <h1 className={lesson.display}>{t.fingerDone.title(finger + 1)}</h1>
          <p className={lesson.muted}>{lessonTitle}</p>
        </div>
        {showKoban ? (
          // Kobannya sudah terbang di ringkasan sesi sebelum layar ini, jadi di sini cukup baris diam.
          <KobanDaily
            still
            gained={kobanGained}
            today={kobanToday}
            before={kobanBefore}
            capped={kobanCapped}
          />
        ) : (
          <p className={cx(styles.xp, lesson.rise)} style={delay(250)}>
            {t.fingerDone.xp(xp)}
          </p>
        )}
      </div>
      <div className={cx(lesson.footer, lesson.rise)} style={delay(showKoban ? 650 : 400)}>
        {onCafe && (
          <Button block autoFocus onClick={onCafe}>
            {t.cafe.practiceTitle}
          </Button>
        )}
        <Button
          block
          variant={onCafe ? 'secondary' : 'primary'}
          onClick={onContinue}
          autoFocus={!onCafe}
        >
          {t.common.continue}
        </Button>
      </div>
    </div>
  )
}
