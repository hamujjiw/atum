import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { CitySignPicker } from '@/components/app/CitySignPicker'
import { ExamMode } from '@/components/exam/ExamMode'
import { Button, Icon, IconButton } from '@/components/ui'
import { citiesOf } from '@/domain/city'
import {
  HOME_LEVELS,
  homeGroups,
  homeLevelOpen,
  homeLevelRange,
  homePawState,
  homeUnit,
  homeVerdicts,
  pawNumberOf,
  type HomeLevel,
} from '@/domain/homeCheck'
import { allMapPaws, nextIncompletePawId, type PawMapCity } from '@/domain/pawMap'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { localeService, progressService } from '@/services'
import { course } from '@/services/local/contentService'
import { t } from '@/strings'
import { homeCheckExam } from '../lesson/pawExam'
import styles from './HomeCheck.module.css'

const back = '/buku-paw'
// Level tanpa Paw (kotanya belum dirilis) tidak ditampilkan.
const LEVELS = HOME_LEVELS.flatMap((level) => {
  const range = homeLevelRange(course, level)
  return range ? [{ level, ...range }] : []
})

const pawTitle = (pawId: string) =>
  allMapPaws.find((paw) => paw.id === pawId)?.title?.[localeService.locale] ?? t.paw01.title
const cityName = (city: string) => citiesOf(course).find((entry) => entry.id === city)?.name ?? city
const cityKanji = (city: string) =>
  citiesOf(course).find((entry) => entry.id === city)?.kanji ?? cityName(city)

type Verdicts = ReturnType<typeof homeVerdicts>

/** Kepala hasil cek belajar: berapa Paw yang lolos, dengan nada positif, tanpa persen dan tanpa lulus atau gagal. */
function HomeHead({ verdicts }: { verdicts: Verdicts }) {
  const passed = verdicts.filter((verdict) => verdict.passed).length
  const all = passed === verdicts.length
  return (
    <div className={styles.head}>
      <span className={cx(styles.headIcon, passed === 0 && styles.headIconWait)} aria-hidden>
        <Icon name={passed === 0 ? 'clock' : 'check'} size={28} />
      </span>
      <h2 className={styles.headTitle}>
        {passed === 0 ? t.homeCheck.headNone : t.homeCheck.headPassed(passed, verdicts.length)}
      </h2>
      <p className={styles.headBody}>
        {passed === 0 ? t.homeCheck.bodyNone : all ? t.homeCheck.bodyAll : t.homeCheck.bodySome}
      </p>
    </div>
  )
}

/**
 * Belajar di rumah, kerangka tanpa Buku Paw (docs/arsip/Rancangan_Belajar_di_Rumah_atum.md): pilih level, centang Paw yang
 * sudah dipelajari, lalu tes singkat bermode ujian. Paw yang lolos tercatat selesai dan butirnya masuk SRS.
 */
export function HomeCheckRoute() {
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const [now] = useState(() => Date.now())
  const [step, setStep] = useState<'level' | 'pick' | 'test'>('level')
  const [level, setLevel] = useState<HomeLevel>('N5')
  const [picked, setPicked] = useState<string[]>([])
  const [chosenCity, setChosenCity] = useState<PawMapCity | null>(null)
  const [verdicts, setVerdicts] = useState<Verdicts | null>(null)
  const attempt = useMemo(
    () =>
      picked.reduce(
        (sum, pawId) => sum + (progress.units[homeUnit(pawId)]?.attempts?.length ?? 0),
        0,
      ),
    // Set soal dipilih sekali saat tes dimulai.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [picked],
  )
  const sections = useMemo(() => homeCheckExam(picked, attempt), [picked, attempt])
  const count = (id: string) => sections.find((section) => section.id === id)?.questions.length ?? 0
  const total = count('dengar') + count('baca') + count('tulis')
  const minutes = sections.reduce((sum, section) => sum + (section.minutes ?? 0), 0)

  if (step === 'test')
    return (
      <ExamMode
        title={t.homeCheck.title}
        resultTitle={t.homeCheck.resultTitle}
        sections={sections}
        rule={{ total: 0, section: 0 }}
        shareable={false}
        weakPaws={false}
        resultHead={verdicts && <HomeHead verdicts={verdicts} />}
        onExit={() => navigate(back)}
        onFinished={(_scores, answers, results) => {
          const next = homeVerdicts(results)
          setVerdicts(next)
          void progressService.completeHomeCheck({ paws: next, answers })
        }}
        resultExtra={
          verdicts && (
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>{t.homeCheck.perPaw}</h2>
              <ul className={styles.results}>
                {verdicts.map((verdict) => (
                  <li key={verdict.pawId} className={styles.result}>
                    <span>
                      <b>
                        {t.homeCheck.pawLabel(pawNumberOf(verdict.pawId), pawTitle(verdict.pawId))}
                      </b>
                      <span className={styles.meta}>
                        {t.homeCheck.pawScore(verdict.correct, verdict.total)}
                      </span>
                    </span>
                    <span className={cx(styles.verdict, verdict.passed ? styles.ok : styles.low)}>
                      <Icon name={verdict.passed ? 'check' : 'clock'} size={16} />
                      {verdict.passed ? t.homeCheck.passed : t.homeCheck.failed}
                    </span>
                    {!verdict.passed && (
                      <button
                        type="button"
                        className={styles.openPaw}
                        onClick={() => navigate(`/pelajaran/${verdict.pawId}`)}
                      >
                        {t.exam.openPaw}
                        <Icon name="chevronRight" size={16} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )
        }
      />
    )

  const header = (
    <header className={styles.top}>
      <IconButton
        icon={step === 'pick' ? 'chevronLeft' : 'close'}
        label={step === 'pick' ? t.homeCheck.back : t.exam.close}
        onClick={() => (step === 'pick' ? setStep('level') : navigate(back))}
      />
      <span className={styles.topTitle}>{t.homeCheck.title}</span>
    </header>
  )

  if (step === 'level')
    return (
      <div className={cx(styles.screen, styles.levelScreen)}>
        {header}
        <main className={styles.main}>
          <h1 className={styles.title}>{t.homeCheck.title}</h1>
          <ol className={styles.steps}>
            {t.homeCheck.steps.map((text, index) => (
              <li key={text}>
                <span className={styles.stepNumber}>{index + 1}</span>
                {text}
              </li>
            ))}
          </ol>
          <div role="radiogroup" aria-label={t.homeCheck.levelLabel} className={styles.levels}>
            {LEVELS.map(({ level: entry, first, last }) => {
              const open = homeLevelOpen(course, progress, entry, now, admin)
              return (
                <button
                  key={entry}
                  type="button"
                  role="radio"
                  aria-checked={level === entry}
                  disabled={!open}
                  className={cx(styles.level, level === entry && styles.levelOn)}
                  onClick={() => setLevel(entry)}
                >
                  <b>{t.homeCheck.level(entry, first, last)}</b>
                  {!open && <span className={styles.meta}>{t.homeCheck.levelLocked}</span>}
                </button>
              )
            })}
          </div>
          <Button
            block
            variant="secondary"
            onClick={() => navigate('/buku-paw', { state: { fromHome: true } })}
          >
            {t.homeCheck.book}
          </Button>
          <Button block onClick={() => setStep('pick')}>
            {t.homeCheck.next}
          </Button>
        </main>
      </div>
    )

  const toggle = (pawId: string) =>
    setPicked((list) =>
      list.includes(pawId) ? list.filter((id) => id !== pawId) : [...list, pawId],
    )
  const groups = homeGroups(course, level)
  const cities = [...new Set(groups.map((group) => group.city))]
  // Bawaannya kota yang sedang dijalani: kota pertama yang masih punya Paw belum lulus.
  const city =
    chosenCity && cities.includes(chosenCity)
      ? chosenCity
      : (cities.find((entry) => nextIncompletePawId(progress, entry)) ?? cities.at(-1))
  return (
    <div className={styles.screen}>
      {header}
      <main className={styles.main}>
        <h1 className={cx(styles.title, styles.pickTitle)}>{t.homeCheck.pickTitle}</h1>
        {cities.length > 1 && city && (
          <CitySignPicker<PawMapCity>
            label={t.homeCheck.cityLabel}
            value={city}
            options={cities.map((value) => ({
              value,
              label: cityName(value),
              kanji: cityKanji(value),
            }))}
            onChange={setChosenCity}
          />
        )}
        {groups
          .filter((group) => group.city === city)
          .map((group) => (
            <fieldset key={`${group.city}-${group.stage}`} className={styles.group}>
              <legend className={styles.groupTitle}>{t.homeCheck.group(group.stage)}</legend>
              {group.paws.map((pawId) => {
                const state = admin ? 'open' : homePawState(progress, pawId, now)
                return (
                  <label key={pawId} className={cx(styles.paw, state !== 'open' && styles.pawOff)}>
                    <input
                      type="checkbox"
                      checked={picked.includes(pawId)}
                      disabled={state !== 'open'}
                      onChange={() => toggle(pawId)}
                    />
                    <span className={styles.pawName}>
                      {t.homeCheck.pawLabel(pawNumberOf(pawId), pawTitle(pawId))}
                    </span>
                    {state !== 'open' && (
                      <span className={styles.tag}>{t.homeCheck.tags[state]}</span>
                    )}
                  </label>
                )
              })}
            </fieldset>
          ))}
        <div className={styles.footer}>
          <p className={styles.meta}>
            {picked.length
              ? `${t.homeCheck.summary(total, count('dengar'), count('baca'), count('tulis'))}, ${t.homeCheck.minutes(minutes)}`
              : t.homeCheck.none}
          </p>
          <Button block disabled={!picked.length || !total} onClick={() => setStep('test')}>
            {t.homeCheck.start}
          </Button>
        </div>
      </main>
    </div>
  )
}
