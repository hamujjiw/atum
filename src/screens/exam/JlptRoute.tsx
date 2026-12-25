import { SoonCard } from '@/components/app/SoonCard'
import page from '@/components/app/Page.module.css'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { Segmented } from '@/components/app/Segmented'
import { Button, Cat, Icon, IconButton } from '@/components/ui'
import {
  SIMULATIONS,
  simulationPawProgress,
  simulationReleased,
  simulationState,
  type SimulationLevel,
} from '@/domain/examMode'
import { isUpcomingLevel } from '@/domain/city'
import { useGuestGate } from '@/hooks/useGuestGate'
import { usePaidLock } from '@/hooks/useAccess'
import { useAskLock } from '@/hooks/useAskLock'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { cx } from '@/lib/cx'
import { contentService, localeService } from '@/services'
import { t } from '@/strings'
import hub from './ExamHub.module.css'
import styles from './HomeCheck.module.css'

const LEVELS = ['N5', 'N4', 'N3', 'N2'] as const
type JlptLevel = (typeof LEVELS)[number]

/**
 * Simulasi JLPT: pilih level (`?level=` dari tab Ujian), penjelasan singkat, mulai, dan contoh soal. Latihan soal ada di tab Ujian. Level yang kotanya belum rilis
 * (`simulationReleased`) hanya untuk admin. Level yang kotanya belum dibuat (N2, `UPCOMING_LEVELS`) terkunci untuk semua
 * orang.
 */
export function JlptRoute() {
  const navigate = useNavigate()
  const admin = useAdmin()
  const [searchParams] = useSearchParams()
  const [level, setLevel] = useState<JlptLevel>(
    () => LEVELS.find((entry) => entry === searchParams.get('level')) ?? 'N5',
  )
  const simLevel = isUpcomingLevel(level) ? null : level
  const ready = simLevel !== null && (admin || simulationReleased(simLevel))

  return (
    <div className={styles.screen}>
      <header className={cx(page.topBar, hub.jlptTop)}>
        <IconButton icon="close" label={t.common.close} onClick={() => navigate('/ulangan')} />
        <h1 className={page.topTitle}>{t.exam.jlptTitle}</h1>
        <span aria-hidden="true" />
      </header>
      <main className={hub.jlptMain}>
        <Segmented<JlptLevel>
          className={hub.jlptSeg}
          label={t.exam.jlptLevelLabel}
          value={level}
          options={LEVELS.map((value) => ({
            value,
            label: value,
            ...(isUpcomingLevel(value) && { previewDescription: t.city.soon }),
          }))}
          onChange={setLevel}
        />
        {simLevel && ready ? (
          <div className={hub.simCard}>
            <SimulationPanel key={simLevel} level={simLevel} />
          </div>
        ) : (
          <div className={hub.soon}>
            <SoonCard size="lg" title={t.exam.jlptSoon(level)} />
          </div>
        )}
      </main>
    </div>
  )
}

function SimulationPanel({ level }: { level: SimulationLevel }) {
  const { go, prompt: guestPrompt } = useGuestGate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const content = useAsync(() => contentService.getSimulation(level), [level])
  const paws = simulationPawProgress(progress, level)
  const path = `/ujian/${SIMULATIONS[level].path}`
  const paid = !usePaidLock().canOpenPath(path)
  useAskLock(level !== 'N5')
  const open = admin || paws.unlocked
  const [now] = useState(() => Date.now())
  const sim = simulationState(progress.units[SIMULATIONS[level].unit], now)
  const minutes = content.data?.sections.reduce((sum, section) => sum + section.minutes, 0) ?? 0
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
        <div className={hub.simMedallion} aria-hidden="true">
          <Cat mascot="atum" headband mood="idle" size="108%" label="" className={hub.simMascot} />
        </div>
        <h2 id="sim-title" className={hub.cardTitle}>
          {t.exam.simTitle(level)}
        </h2>
        {minutes > 0 && (
          <span className={hub.metaPill}>
            <Icon name="clock" size={15} />
            {t.exam.simMeta(minutes)}
          </span>
        )}
        {paid ? null : !open ? (
          <>
            <span
              className={hub.bar}
              role="progressbar"
              aria-label={t.exam.simTitle(level)}
              aria-valuemin={0}
              aria-valuemax={paws.total}
              aria-valuenow={paws.done}
            >
              <i style={{ width: `${(paws.done / paws.total) * 100}%` }} />
            </span>
            <p className={hub.meta}>{t.exam.simLocked(level, paws.done, paws.total)}</p>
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
        {paid ? (
          <Button
            block
            aria-label={t.latsol.paidAction(t.exam.simTitle(level))}
            icon={<Icon name="lock" size={18} />}
            onClick={() => go(path)}
          >
            {t.exam.simStart}
          </Button>
        ) : (
          open && (
            <Button block onClick={() => go(path)}>
              {sim.official ? t.exam.simStart : t.exam.practiceStart}
            </Button>
          )
        )}
        <Button
          variant={paid || open ? 'ghost' : 'secondary'}
          block
          onClick={() =>
            go(level === 'N5' ? '/ujian/contoh' : `/ujian/contoh-${level.toLowerCase()}`)
          }
        >
          {t.exam.sampleStart}
        </Button>
      </div>
      {guestPrompt}
    </>
  )
}
