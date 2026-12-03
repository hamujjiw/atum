import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Icon } from '@/components/ui'
import { n5PawProgress, SIMULATION_UNIT, simulationState } from '@/domain/examMode'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { cx } from '@/lib/cx'
import { contentService, localeService } from '@/services'
import { t } from '@/strings'
import styles from './ExamHub.module.css'
import { practiceList } from './phaseTarget'

/** Isi segmen Ujian di tab Ulangan (Rancangan Ujian bagian 6). */
export function ExamHub() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const content = useAsync(() => contentService.getSimulation(), [])
  const paws = n5PawProgress(progress)
  const open = admin || paws.unlocked
  const samples = content.data?.samples.length ?? 0
  const [now] = useState(() => Date.now())
  const sim = simulationState(progress.units[SIMULATION_UNIT], now)
  const recent = sim.attempts.slice(-3).reverse()
  const day = (at: number) =>
    new Date(at).toLocaleDateString(localeService.locale === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'short',
    })
  const practice = practiceList(progress)
  const practiceOpen = practice.filter((entry) => entry.open)
  const practiceCities = [
    ...practiceOpen
      .reduce((groups, entry) => {
        groups.set(entry.target.city, [...(groups.get(entry.target.city) ?? []), entry])
        return groups
      }, new Map<string, typeof practiceOpen>())
      .entries(),
  ]
  const hours = sim.nextOfficialAt
    ? Math.max(1, Math.ceil((sim.nextOfficialAt - now) / 3_600_000))
    : 0

  return (
    <div className={styles.hub}>
      <section className={styles.card} aria-labelledby="home-title">
        <div className={styles.row}>
          <Icon name="book" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="home-title" className={styles.cardTitle}>
              {t.homeCheck.cardTitle}
            </h2>
            <p className={styles.meta}>{t.homeCheck.cardBody}</p>
          </div>
        </div>
        <Button variant="secondary" block onClick={() => navigate('/ujian/rumah')}>
          {t.homeCheck.cardStart}
        </Button>
      </section>

      <section className={styles.card} aria-labelledby="sim-title">
        <div className={styles.row}>
          {!open && (
            <span className={styles.lock}>
              <Icon name="lock" size={22} />
              <span className="sr-only">{t.exam.lockedLabel}</span>
            </span>
          )}
          <div className={styles.grow}>
            <h2 id="sim-title" className={styles.cardTitle}>
              {t.exam.simTitle}
            </h2>
            <p className={styles.meta}>{t.exam.simMeta}</p>
          </div>
        </div>
        {!open ? (
          <>
            <span
              className={styles.bar}
              role="progressbar"
              aria-label={t.exam.simTitle}
              aria-valuemin={0}
              aria-valuemax={paws.total}
              aria-valuenow={paws.done}
            >
              <i style={{ width: `${(paws.done / paws.total) * 100}%` }} />
            </span>
            <p className={styles.meta}>{t.exam.simLocked(paws.done, paws.total)}</p>
          </>
        ) : (
          <>
            {sim.passed && (
              <span className={cx(styles.status, styles.passed)}>
                <Icon name="check" size={16} />
                {t.exam.simPassed(Math.round(sim.best * 100))}
              </span>
            )}
            <p className={styles.meta}>
              {sim.passed ? t.exam.simPractice : hours ? t.exam.simCooling(hours) : t.exam.simReady}
            </p>
            {recent.length > 0 && (
              <div>
                <h3 className={styles.subTitle}>{t.exam.historyTitle}</h3>
                <ul className={styles.history}>
                  {recent.map((attempt) => {
                    const kind = t.exam.attemptKind[attempt.official ? 'official' : 'practice']
                    const score = Math.round(attempt.ratio * 100)
                    return (
                      <li
                        key={`${attempt.at}:${attempt.set}`}
                        aria-label={t.exam.attemptLabel(
                          day(attempt.at),
                          kind,
                          score,
                          attempt.passed,
                        )}
                      >
                        <span>{day(attempt.at)}</span>
                        <span className={styles.kind}>{kind}</span>
                        <b className={attempt.passed ? styles.ok : styles.low}>
                          <Icon name={attempt.passed ? 'check' : 'alert'} size={14} />
                          {score}%
                        </b>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
            <Button block onClick={() => navigate('/ujian/simulasi-n5')}>
              {sim.official ? t.exam.simStart : t.exam.practiceStart}
            </Button>
          </>
        )}
      </section>

      <section className={styles.card} aria-labelledby="sample-title">
        <div className={styles.row}>
          <Icon name="eye" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="sample-title" className={styles.cardTitle}>
              {t.exam.sampleTitle}
            </h2>
            {samples > 0 && <p className={styles.meta}>{t.exam.sampleMeta(samples)}</p>}
          </div>
        </div>
        <Button variant="secondary" block onClick={() => navigate('/ujian/contoh')}>
          {t.exam.sampleStart}
        </Button>
      </section>
      <section className={styles.card} aria-labelledby="practice-title">
        <div className={styles.row}>
          <Icon name="review" size={26} className={styles.icon} />
          <div className={styles.grow}>
            <h2 id="practice-title" className={styles.cardTitle}>
              {t.exam.practiceTitle}
            </h2>
            <p className={styles.meta}>{t.exam.practiceMeta}</p>
          </div>
        </div>
        {practiceCities.map(([city, entries], index) => (
          <details
            key={city}
            className={styles.cityGroup}
            open={index === practiceCities.length - 1}
          >
            <summary className={styles.citySummary}>
              <span>{t.exam.practiceCity(entries[0]!.target.cityName, entries.length)}</span>
              <Icon name="chevronRight" size={18} className={styles.summaryIcon} />
            </summary>
            <ul className={styles.practice}>
              {entries.map(({ stageId, target }) => (
                <li key={stageId}>
                  <button
                    type="button"
                    className={styles.practiceRow}
                    onClick={() => navigate(`/ujian/latihan/${stageId}`)}
                  >
                    <span>{target.title}</span>
                    <Icon name="chevronRight" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          </details>
        ))}
        <p className={styles.meta}>
          {practiceOpen.length === 0
            ? t.exam.practiceNone
            : t.exam.practiceLocked(practice.length - practiceOpen.length)}
        </p>
      </section>
    </div>
  )
}
