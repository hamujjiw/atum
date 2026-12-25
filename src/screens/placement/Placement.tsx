import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { LearningHandoff } from '@/components/app/LearningHandoff'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import {
  cityPlacementOutcome,
  firstOpenPlacementIndex,
  openPlacementLevels,
  placementCities,
  placementReach,
} from '@/domain/cityPlacement'
import { capPlacement } from '@/domain/access'
import { KANA_STAGE_PATH } from '@/domain/kanaGate'
import { placementCostumes, type SetId } from '@/domain/costume'
import { pawEvidence } from '@/domain/paw01'
import { usePaidLock } from '@/hooks/useAccess'
import { useAppState } from '@/hooks/useAppState'
import { progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import jlpt from '@/styles/Jlpt.module.css'
import { placementExam } from '../lesson/pawExam'
import { LevelChoice } from '../onboarding/LevelChoice'
import { SkipCelebration } from './SkipCelebration'
import { Milestone, MilestoneHandoff } from '../lesson/Milestone'
import styles from './Placement.module.css'

export function Placement() {
  const navigate = useNavigate()
  const location = useLocation()
  const { progress } = useAppState()
  const { canBrowse } = usePaidLock()
  const rawReturn = location.state?.returnTo
  const returnTo = rawReturn === '/kota' || rawReturn === '/pengaturan' ? rawReturn : undefined
  const shortcutLevel = location.state?.kanaShortcut
  const shortcutIndex = shortcutLevel
    ? placementCities.findIndex(({ level }) => level.endsWith(shortcutLevel))
    : -1
  const levelShortcut = shortcutIndex !== -1
  // Keadaan saat tes dibuka: hasil yang sedang disimpan tidak boleh mengubah layar hasil.
  const [pawDone] = useState(
    () => (pawId: string) =>
      progress.units[pawId]?.status === 'completed' ||
      Boolean(pawEvidence(progress, 'palm', pawId)),
  )
  // Dari Pilih kota atau Pengaturan: pengguna yang sudah belajar memilih level tesnya sendiri.
  const [openLevels] = useState(() => (returnTo ? openPlacementLevels(pawDone) : []))
  const choosesLevel = openLevels.length > 1
  const [cityIndex, setCityIndex] = useState(() => {
    if (levelShortcut) return shortcutIndex
    const firstOpen = firstOpenPlacementIndex(pawDone)
    return firstOpen === -1 ? Math.max(0, placementCities.length - 1) : firstOpen
  })
  /** Kota pertama tes ini; gagal total di sini berarti belum ada yang terbukti. */
  const [startIndex, setStartIndex] = useState(cityIndex)
  const [step, setStep] = useState<'level' | 'bridge' | 'test' | 'result' | 'celebrate'>(
    choosesLevel ? 'level' : 'bridge',
  )
  const [result, setResult] = useState<PlayerResult | null>(null)
  const [gift, setGift] = useState<SetId | null>(null)
  const [busy, setBusy] = useState(false)
  const city = placementCities[cityIndex]!
  const exam = useMemo(() => placementExam(city.exam), [city.exam])
  const correct = result?.answers.filter((answer) => answer.correct).length ?? 0
  const passed = Boolean(result) && correct >= Math.ceil(exam.questions.length * exam.passScore)
  const nextCity = passed ? placementCities[cityIndex + 1] : undefined
  const reach = result
    ? placementReach(
        city.id,
        exam.questions.map((question) => question.id),
        result.answers,
      )
    : 0
  const fallback =
    levelShortcut &&
    cityIndex === shortcutIndex &&
    cityIndex > 0 &&
    result !== null &&
    !passed &&
    reach === 0
      ? placementCities[cityIndex - 1]
      : undefined
  const outcome = fallback
    ? cityPlacementOutcome(cityIndex - 1, false)
    : cityPlacementOutcome(cityIndex, passed, reach)
  // Yang sudah punya progres tidak dipindahkan kalau tesnya belum membuktikan apa pun: Paw yang dilompati tetap belum
  // selesai (pilih N3 lalu gagal), dan yang sudah lebih jauh tidak dikirim mundur.
  const stays =
    Boolean(returnTo) &&
    !passed &&
    ((reach === 0 && cityIndex === startIndex) || outcome.skippedUnitIds.every(pawDone))
  // Materi yang butuh paket tidak ikut ditandai selesai, dan kotanya dimulai dari Paw contoh.
  const applied = capPlacement(outcome, canBrowse, pawDone)
  const startCode = applied.startUnit.slice('paw-'.length)
  const partial = !passed && reach > 0 && !applied.openCity
  const startCity = fallback?.name ?? city.name
  const leave = () => {
    if (returnTo) {
      navigate(returnTo, { replace: true })
      return
    }
    navigate(KANA_STAGE_PATH, {
      replace: true,
      state: location.state?.fromKanaLevelChoice === true ? { chooseKanaLevel: true } : undefined,
    })
  }

  const begin = async () => {
    if (busy) return
    setBusy(true)
    try {
      await progressService.applyPlacement({
        startUnit: applied.startUnit,
        skippedUnitIds: applied.skippedUnitIds,
        openCity: applied.openCity,
        knownScripts: [],
        knownKanaIds: [],
      })
      progressService.chooseKanaStart()
      const [rare] = placementCostumes(course, applied.startUnit)
      if (rare) {
        setGift(rare)
        setStep('celebrate')
      } else navigate(applied.arrivePath, { replace: true })
    } finally {
      setBusy(false)
    }
  }

  if (step === 'test') {
    return (
      <LessonPlayer
        key={city.id}
        questions={exam.questions}
        items={itemsById}
        mode="placement"
        passMark={Math.ceil(exam.questions.length * exam.passScore)}
        label={city.name}
        showQuestionCount
        onExit={leave}
        onFinish={(score) => {
          setResult(score)
          setStep('result')
        }}
      />
    )
  }

  if (step === 'level') {
    return (
      <LevelChoice
        title={t.placement.levelTitle}
        options={openLevels.map((entry) => entry.level)}
        onContinue={(level) => {
          const index = openLevels.find((entry) => entry.level === level)!.cityIndex
          setStartIndex(index)
          setCityIndex(index)
          setResult(null)
          setStep('bridge')
        }}
        secondary={() => (
          <Button block variant="ghost" onClick={leave}>
            {t.common.back}
          </Button>
        )}
      />
    )
  }

  if (step === 'bridge') {
    return (
      <LearningHandoff
        title={t.placement.cityTest(city.name)}
        detail={t.placement.cityTestDetail(exam.questions.length)}
      >
        <Button block autoFocus onClick={() => setStep('test')}>
          {t.common.continue}
        </Button>
        <Button block variant="ghost" onClick={choosesLevel ? () => setStep('level') : leave}>
          {t.common.back}
        </Button>
      </LearningHandoff>
    )
  }

  if (step === 'result' && stays) {
    return (
      <LearningHandoff title={t.placement.stayTitle} detail={t.placement.stayDetail} mood="idle">
        <Button
          block
          autoFocus
          onClick={() => {
            progressService.chooseKanaStart()
            navigate('/belajar', { replace: true })
          }}
        >
          {t.review.continueLearning}
        </Button>
        {choosesLevel && (
          <Button block variant="ghost" onClick={() => setStep('level')}>
            {t.placement.otherLevel}
          </Button>
        )}
      </LearningHandoff>
    )
  }

  if (step === 'celebrate' && gift) {
    return (
      <SkipCelebration
        item={gift}
        unit={{ code: applied.startUnit.slice(4) }}
        title={passed && !nextCity ? t.placement.cityPassed(city.name) : undefined}
        onStart={async (wear) => {
          if (wear) await progressService.setWear(gift)
          navigate(applied.arrivePath, { replace: true })
        }}
      />
    )
  }

  const Handoff = passed ? MilestoneHandoff : LearningHandoff
  const handoff = (
    <Handoff
      title={
        passed
          ? nextCity
            ? t.milestone.city(nextCity.name)
            : t.milestone.start
          : partial
            ? t.placement.pawStart(startCode)
            : t.placement.cityStart(startCity)
      }
      detail={passed ? undefined : t.placement.cityScore(correct, exam.questions.length)}
      {...(!passed ? { mood: 'idle' as const } : {})}
    >
      <Button block autoFocus loading={busy} onClick={() => void begin()}>
        {nextCity
          ? t.placement.startNextCity(nextCity.name)
          : passed
            ? t.placement.startLearning
            : partial
              ? t.placement.startPaw(startCode)
              : t.placement.startCity(startCity)}
      </Button>
      {nextCity && (
        <Button
          block
          variant="secondary"
          disabled={busy}
          onClick={() => {
            setCityIndex(cityIndex + 1)
            setResult(null)
            setStep('test')
          }}
        >
          {t.placement.testNextCity(nextCity.name)}
        </Button>
      )}
    </Handoff>
  )
  return passed ? (
    <Milestone
      key={city.id}
      title={t.placement.cityPassed(city.name)}
      accuracy={correct / exam.questions.length}
      perfect={result?.perfect}
      detail={t.placement.cityScore(correct, exam.questions.length)}
      highlight={
        <span className={`${jlpt.matte} ${styles.level}`}>{t.placement.levels[city.level]}</span>
      }
    >
      {handoff}
    </Milestone>
  ) : (
    handoff
  )
}
