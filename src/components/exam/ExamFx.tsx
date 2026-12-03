import { useEffect, useState } from 'react'
import { Button, Cat, Icon, Paw } from '@/components/ui'
import type { SectionRun, SectionScore } from '@/domain/examMode'
import type { BadgeId } from '@/domain/progressModel'
import { useCountUp } from '@/hooks/useCountUp'
import { cx } from '@/lib/cx'
import { t } from '@/strings'
import styles from './ExamFx.module.css'
import { COUNT_STEP_MS, PROCTOR } from './examExtras'

export function Countdown({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(3)
  useEffect(() => {
    if (count === 0) {
      onDone()
      return
    }
    const timer = window.setTimeout(() => setCount((value) => value - 1), COUNT_STEP_MS)
    return () => window.clearTimeout(timer)
    // onDone dipanggil sekali saat hitungan habis.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count])
  return (
    <div className={styles.countdown} role="status" aria-live="assertive">
      <Cat mascot={PROCTOR} host mood="wave" size={96} label="" />
      {count > 0 && (
        <span key={count} className={styles.count} aria-label={t.exam.countdown(count)}>
          {count}
        </span>
      )}
    </div>
  )
}

/** Bilah kemajuan berupa jejak paw: terisi saat dijawab, paw sekarang lebih besar, yang ditandai bertitik. */
export function PawTrack({ run }: { run: SectionRun }) {
  const answered = run.answers.filter((answer) => answer !== null).length
  return (
    <ol
      className={styles.track}
      role="progressbar"
      aria-label={t.exam.progressLabel}
      aria-valuemin={0}
      aria-valuemax={run.answers.length}
      aria-valuenow={answered}
      aria-valuetext={t.exam.progressValue(answered, run.answers.length)}
    >
      {run.answers.map((answer, index) => (
        <li
          key={index}
          className={cx(
            styles.step,
            answer !== null && styles.stepDone,
            index === run.index && styles.stepNow,
            run.flags[index] && styles.stepFlag,
          )}
        >
          <Paw size={12} filled={answer !== null ? 5 : 0} />
        </li>
      ))}
    </ol>
  )
}

/** Jeda antarbagian: kucing meregang, bagian berikutnya, lalu lanjut ke pembukanya. */
export function SectionBreak({
  done,
  next,
  meta,
  timedOut,
  onNext,
}: {
  done: number
  next: string
  meta: string
  timedOut: boolean
  onNext: () => void
}) {
  return (
    <section className={styles.break} aria-labelledby="exam-break-title">
      <div className={styles.stretch}>
        <Cat mascot={PROCTOR} host mood="happy" size={128} label="" />
      </div>
      <h1 id="exam-break-title" className={styles.breakTitle}>
        {t.exam.breakTitle(done)}
      </h1>
      <p className={styles.breakBody}>{timedOut ? t.exam.timeUp : t.exam.breakBody}</p>
      <div className={styles.nextCard}>
        <span className={styles.nextLabel}>{t.exam.breakNext}</span>
        <b>{next}</b>
        <span className={styles.nextLabel}>{meta}</span>
      </div>
      <Button block onClick={onNext}>
        {t.exam.breakGo}
      </Button>
    </section>
  )
}

const RING = 2 * Math.PI * 34

export interface ExamReward {
  koban: number
  badge: BadgeId | null
}

/** Kepala layar hasil: skor menghitung naik dan cincin terisi, cap 合格 saat lulus, dan kucing yang bereaksi. */
export function ResultHero({
  ratio,
  passed,
  sample,
  note,
  reward,
  weakest,
}: {
  ratio: number
  passed: boolean
  sample?: boolean
  note: string
  reward: ExamReward | null
  /** Nama bagian terlemah, untuk kalimat penyemangat saat belum lulus. */
  weakest?: string
}) {
  const percent = Math.round(ratio * 100)
  const shown = useCountUp(percent, 200, 900)
  const cheer = passed && !sample
  return (
    <div className={styles.hero} data-passed={cheer || undefined}>
      {cheer && <Burst />}
      <div className={styles.heroRow}>
        <span className={styles.ring} role="img" aria-label={`${percent}%`}>
          <svg viewBox="0 0 84 84" aria-hidden="true">
            <circle className={styles.ringTrack} cx="42" cy="42" r="34" />
            <circle
              className={cx(styles.ringFill, passed ? styles.ringOk : styles.ringLow)}
              cx="42"
              cy="42"
              r="34"
              style={{
                strokeDasharray: RING,
                strokeDashoffset: RING * (1 - ratio),
                ['--ring-len' as string]: RING,
              }}
            />
          </svg>
          <b aria-hidden="true">{shown}%</b>
          {cheer && (
            <span className={styles.hanko} lang="ja" aria-hidden="true">
              合格
            </span>
          )}
        </span>
        {!sample && (
          <div className={styles.verdictBox}>
            <span className={cx(styles.verdict, passed ? styles.ok : styles.low)}>
              <Icon name={passed ? 'check' : 'alert'} size={16} />
              {passed ? t.exam.passed : t.exam.notPassed}
            </span>
            <p className={styles.small}>{note}</p>
          </div>
        )}
        {!sample && (
          <span className={styles.heroCat} data-share-cat>
            <Cat mood={passed ? 'cheer' : 'wave'} size="100%" label="" />
          </span>
        )}
      </div>
      {!sample && (
        <p className={styles.cheerLine}>
          {passed ? t.exam.cheerPassed : weakest ? t.exam.cheerLowAt(weakest) : t.exam.cheerLow}
        </p>
      )}
      {cheer && reward && (reward.koban > 0 || reward.badge) && (
        <div className={styles.rewards}>
          {reward.koban > 0 && (
            <span className={styles.reward}>
              <Icon name="wallet" size={16} />
              {t.exam.kobanGained(reward.koban)}
            </span>
          )}
          {reward.badge && (
            <span className={styles.reward}>
              <Icon name="star" size={16} />
              {t.exam.badgeEarned(t.badges[reward.badge].name)}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

/** Bilah tiap bagian terisi bergiliran, dengan garis batas 55%. */
export function SectionBars({
  line,
  scores,
  label,
}: {
  /** Garis batas tiap bagian (0: tanpa garis). */
  line: (id: SectionScore['id']) => number
  scores: SectionScore[]
  label: (id: SectionScore['id']) => string
}) {
  return (
    <>
      {scores.map((score, index) => (
        <div key={score.id} className={styles.secRow}>
          <span>{label(score.id)}</span>
          <b>
            {score.correct}/{score.total}
          </b>
          <span
            className={styles.secBar}
            role="img"
            aria-label={`${Math.round(score.ratio * 100)}%, ${t.exam.sectionLine}`}
          >
            <i
              className={score.ratio >= line(score.id) ? styles.barOk : styles.barLow}
              style={{ width: `${Math.round(score.ratio * 100)}%`, ['--n' as string]: index }}
            />
            {line(score.id) > 0 && <s style={{ left: `${line(score.id) * 100}%` }} />}
          </span>
        </div>
      ))}
    </>
  )
}

/** Konfeti lulus: meletup dari cincin skor ke segala arah, lalu jatuh pelan. */
function Burst() {
  return (
    <div className={styles.burst} aria-hidden="true">
      {Array.from({ length: 24 }, (_, index) => (
        <span
          key={index}
          style={{ ['--i' as string]: index, ['--d' as string]: 110 + ((index * 37) % 90) }}
        />
      ))}
    </div>
  )
}
