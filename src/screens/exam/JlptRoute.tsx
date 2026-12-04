import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import { Button, Cat, Icon, IconButton } from '@/components/ui'
import { n5PawProgress, SIMULATION_UNIT, simulationState } from '@/domain/examMode'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { cx } from '@/lib/cx'
import { contentService, localeService } from '@/services'
import { t } from '@/strings'
import hub from './ExamHub.module.css'
import styles from './HomeCheck.module.css'

const LEVELS = ['N5', 'N4', 'N3'] as const
type JlptLevel = (typeof LEVELS)[number]

/** Simulasi JLPT: pilih level, lalu penjelasan singkat, mulai, dan contoh soal. Baru N5 yang tersedia. */
export function JlptRoute() {
  const navigate = useNavigate()
  const [level, setLevel] = useState<JlptLevel>('N5')

  return (
    <div className={styles.screen}>
      <header className={styles.top}>
        <IconButton icon="close" label={t.common.close} onClick={() => navigate('/ulangan')} />
      </header>
      <main className={hub.jlptMain}>
        <h1 className={styles.title}>{t.exam.jlptTitle}</h1>
        <Segmented<JlptLevel>
          label={t.exam.jlptLevelLabel}
          value={level}
          options={LEVELS.map((value) => ({ value, label: value }))}
          onChange={setLevel}
        />
        {level === 'N5' ? (
          <N5Panel />
        ) : (
          <section className={hub.soon}>
            <Cat mascot="atum" mood="sleep" size={128} label="" />
            <p className={hub.soonText}>{t.exam.jlptSoon(level)}</p>
          </section>
        )}
      </main>
    </div>
  )
}

function N5Panel() {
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
  const hours = sim.nextOfficialAt
    ? Math.max(1, Math.ceil((sim.nextOfficialAt - now) / 3_600_000))
    : 0
  const day = (at: number) =>
    new Date(at).toLocaleDateString(localeService.locale === 'id' ? 'id-ID' : 'en-US', {
      day: 'numeric',
      month: 'short',
    })

  return (
    <>
      <section className={hub.n5} aria-labelledby="sim-title">
        <Cat mascot="atum" headband mood="idle" size={112} label="" />
        <h2 id="sim-title" className={hub.cardTitle}>
          {t.exam.simTitle}
        </h2>
        <p className={cx(hub.meta, hub.center)}>{t.exam.jlptBody}</p>
        <p className={cx(hub.meta, hub.center)}>{t.exam.simMeta}</p>
        {!open ? (
          <>
            <span
              className={hub.bar}
              role="progressbar"
              aria-label={t.exam.simTitle}
              aria-valuemin={0}
              aria-valuemax={paws.total}
              aria-valuenow={paws.done}
            >
              <i style={{ width: `${(paws.done / paws.total) * 100}%` }} />
            </span>
            <p className={hub.meta}>{t.exam.simLocked(paws.done, paws.total)}</p>
          </>
        ) : (
          <>
            {sim.passed && (
              <span className={cx(hub.status, hub.passed)}>
                <Icon name="check" size={16} />
                {t.exam.simPassed(Math.round(sim.best * 100))}
              </span>
            )}
            {(sim.passed || hours > 0) && (
              <p className={hub.meta}>
                {sim.passed ? t.exam.simPractice : t.exam.simCooling(hours)}
              </p>
            )}
            {recent.length > 0 && (
              <div className={hub.historyBox}>
                <h3 className={hub.subTitle}>{t.exam.historyTitle}</h3>
                <ul className={hub.history}>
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
                        <span className={hub.kind}>{kind}</span>
                        <b className={attempt.passed ? hub.ok : hub.low}>
                          <Icon name={attempt.passed ? 'check' : 'alert'} size={14} />
                          {score}%
                        </b>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </>
        )}
      </section>
      <div className={hub.n5Foot}>
        {open && (
          <Button block onClick={() => navigate('/ujian/simulasi-n5')}>
            {sim.official ? t.exam.simStart : t.exam.practiceStart}
          </Button>
        )}
        <Button variant="secondary" block onClick={() => navigate('/ujian/contoh')}>
          {t.exam.sampleStart}
        </Button>
        {samples > 0 && <p className={cx(hub.meta, hub.center)}>{t.exam.sampleMeta(samples)}</p>}
      </div>
    </>
  )
}
