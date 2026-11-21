import { useState } from 'react'
import { useNavigate } from 'react-router'
import { arrivalPath, citiesOf, cityOfStage, FIRST_CITY, FIRST_UNIT } from '@/domain/city'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button, Cat, Icon, type IconName } from '@/components/ui'
import type { PlacementContent, Question } from '@/domain/content'
import { placementCostumes, type SetId } from '@/domain/costume'
import { allUnits } from '@/domain/courseView'
import {
  cityOffer,
  nextCheckpoint,
  nextUnitProbe,
  placementStartUnit,
  probeUnits,
  stagePassed,
  MAX_SKIP_STAGE,
  STAGE_PASS,
  STAGE_SIZE,
  UNIT_PASS,
  UNIT_PROBE_SIZE,
  unitPassed,
  unitProbeQuestions,
  type PlacementScores,
} from '@/domain/placement'
import { useAsync } from '@/hooks/useAsync'
import { cx } from '@/lib/cx'
import { contentService, progressService } from '@/services'
import { course, itemsById } from '@/services/local/contentService'
import { t } from '@/strings'
import { Loading } from '../lesson/NotReady'
import { SkipCelebration } from './SkipCelebration'
import styles from './Placement.module.css'
import { BEGINNER_PAW_PATH, KANA_STAGE_PATH } from '@/domain/kanaGate'

/** Bagian tes: kota pertama (Fukuoka), lalu kota kedua (Hiroshima) kalau ditawarkan dan diterima. */
type Part = 0 | 1

type Step =
  | { part: 'bridge' }
  | { part: 'vocab'; city: Part; stage: number; questions: Question[]; round: number }
  | { part: 'unit'; city: Part; unit: string; questions: Question[]; round: number }
  | { part: 'loading' }
  | { part: 'result' }
  | { part: 'celebrate'; item: SetId }

/** Perkiraan soal kosakata untuk bilah kemajuan: biasanya tiga pos tahap, lalu dua atau tiga unit. */
const VOCAB_ESTIMATE = 3 * STAGE_SIZE
const UNIT_ESTIMATE = 3 * UNIT_PROBE_SIZE

const correctCount = (result: PlayerResult) =>
  result.answers.filter((answer) => answer.correct).length

const units = allUnits(course)
const unitOrder = units.map((unit) => unit.id)
// Tiap bagian menguji tahap satu kota. Pos tahap memakai nomor tahap di kotanya (1 = Tahap 1), bukan id tahapnya,
// karena tahap Fukuoka ber-id 1 dan 17 sampai 19. MAX_SKIP_STAGE 4 berarti paling jauh Tahap 4 kota itu.
const CITIES = citiesOf(course)
  .slice(0, 2)
  .map((city) => {
    const stages = course.stages.filter(
      (stage) => cityOfStage(course, stage) === city.id && stage.units.length > 0,
    )
    return {
      id: city.id,
      name: city.name,
      stages,
      ranks: stages.map((stage, index) => ({
        id: index + 1,
        units: stage.units.map((unit) => unit.id),
      })),
    }
  })
const cityAt = (part: Part) => CITIES[part] ?? CITIES[0]!
const unitCity = (unitId: string) => {
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return stage ? cityOfStage(course, stage) : FIRST_CITY
}
const stageAt = (part: Part, rank: number) => cityAt(part).stages[rank - 1]
/** Tahap terjauh yang boleh dilewati bagian Fukuoka: tahap terakhirnya hanya kalau tawaran Hiroshima muncul. */
const firstCityCap = (scores: PlacementScores) =>
  Math.min(
    MAX_SKIP_STAGE,
    cityOffer(scores, cityAt(0).stages.length)
      ? cityAt(0).stages.length
      : cityAt(0).stages.length - 1,
  )
/** Layar tiba kota tempat pengguna mulai, lalu pelajaran pertamanya. */
const arriveAt = (unitId: string) => {
  if (unitId === (unitOrder[0] ?? FIRST_UNIT)) return BEGINNER_PAW_PATH
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return arrivalPath(
    `/pelajaran/${firstLessonOf(unitId)}`,
    stage ? cityOfStage(course, stage) : FIRST_CITY,
  )
}
const unitCode = (unitId: string) => units.find((unit) => unit.id === unitId)?.code ?? ''
const firstLessonOf = (unitId: string) =>
  units.find((unit) => unit.id === unitId)?.lessons[0]?.id ?? `${FIRST_UNIT}-l1`

const LEVEL_ICON = { fluent: 'check', none: 'close' } as const satisfies Record<string, IconName>

function PlacementTest({ content }: { content: PlacementContent }) {
  // Tes kosakata hanya untuk tahap yang punya pos soal, sampai MAX_SKIP_STAGE di tiap kota.
  const checkpoints = (part: Part) =>
    content.kosakata
      .map((group) => cityAt(part).stages.findIndex((stage) => stage.id === group.stage) + 1)
      .filter((rank) => rank > 0 && rank <= MAX_SKIP_STAGE)
      .sort((a, b) => a - b)
  const navigate = useNavigate()
  const vocabStep = (city: Part, stage: number, round: number): Step => ({
    part: 'vocab',
    city,
    stage,
    round,
    questions:
      content.kosakata.find((group) => group.stage === stageAt(city, stage)?.id)?.questions ?? [],
  })
  const [step, setStep] = useState<Step>({ part: 'bridge' })
  const [scores, setScores] = useState<PlacementScores>({
    kanaVerified: true,
    hiragana: [],
    katakana: [],
    stages: [],
    units: [],
  })
  /** Skor bagian Hiroshima. Null selama bagian itu belum diambil. */
  const [second, setSecond] = useState<PlacementScores | null>(null)
  /** Pengguna memilih tetap mulai dari Fukuoka walau ditawari Hiroshima. */
  const [stayFirst, setStayFirst] = useState(false)
  const [answered, setAnswered] = useState(0)
  const [busy, setBusy] = useState(false)

  const leave = () => navigate(KANA_STAGE_PATH, { replace: true })
  const beginner = () => {
    progressService.chooseKanaStart()
    navigate(BEGINNER_PAW_PATH, { replace: true })
  }

  const remaining = () => {
    return (
      Math.max(STAGE_SIZE, VOCAB_ESTIMATE - current.stages.length * STAGE_SIZE) +
      Math.max(UNIT_PROBE_SIZE, UNIT_ESTIMATE - (current.units?.length ?? 0) * UNIT_PROBE_SIZE)
    )
  }
  const current = second ?? scores
  const save = (city: Part, next: PlacementScores) =>
    city === 1 ? setSecond(next) : setScores(next)
  const capOf = (city: Part, next: PlacementScores) =>
    city === 1 ? MAX_SKIP_STAGE : firstCityCap(next)

  // Sesudah pos tahap: uji unit di tahap awal satu per satu sampai unit mulainya ketemu.
  const probeNext = (city: Part, next: PlacementScores, round: number) => {
    const unit = nextUnitProbe(
      probeUnits(next, cityAt(city).ranks, capOf(city, next)),
      next.units ?? [],
    )
    if (!unit) {
      setStep({ part: 'result' })
      return
    }
    setStep({ part: 'loading' })
    void contentService.getUnit(unit).then((content) => {
      const questions = unitProbeQuestions(content?.test?.questions ?? [])
      if (questions.length > 0) {
        setStep({ part: 'unit', city, unit, questions, round })
        return
      }
      // Unit tanpa soal ulangan dianggap dikuasai supaya pencarian tetap berjalan.
      const units = [...(next.units ?? []), { unit, correct: 1, total: 1 }]
      const scored = { ...next, units }
      save(city, scored)
      probeNext(city, scored, round)
    })
  }

  if (step.part === 'loading') return <Loading />

  if (step.part === 'vocab' || step.part === 'unit') {
    const total = answered + Math.max(remaining(), step.questions.length)
    const label =
      step.part === 'vocab'
        ? step.city === 1
          ? t.placement.cityStagePart(cityAt(1).name, step.stage)
          : t.placement.stagePart(step.stage)
        : t.placement.unitPart(unitCode(step.unit))
    return (
      <LessonPlayer
        key={`${step.part}-${step.round}`}
        questions={step.questions}
        items={itemsById}
        mode="placement"
        passMark={Math.min(step.part === 'vocab' ? STAGE_PASS : UNIT_PASS, step.questions.length)}
        label={label}
        progressRange={[answered / total, (answered + step.questions.length) / total]}
        onExit={leave}
        onFinish={(result) => {
          setAnswered(answered + step.questions.length)
          const correct = correctCount(result)
          const round = step.round + 1
          const base = step.city === 1 && second ? second : scores
          if (step.part === 'unit') {
            const units = [
              ...(base.units ?? []),
              { unit: step.unit, correct, total: step.questions.length },
            ]
            const next = { ...base, units }
            save(step.city, next)
            probeNext(step.city, next, round)
            return
          }
          const list = [
            ...base.stages,
            { stage: step.stage, correct, total: step.questions.length },
          ]
          const next = { ...base, stages: list }
          save(step.city, next)
          const stage = nextCheckpoint(list, checkpoints(step.city))
          if (stage) setStep(vocabStep(step.city, stage, round))
          else probeNext(step.city, next, round)
        }}
      />
    )
  }

  if (step.part === 'bridge') {
    return (
      <main className={styles.screen}>
        <div className={styles.body}>
          <Cat mood="cheer" size={170} label="" />
          <span className={styles.micro}>{t.placement.bridgeChip}</span>
          <h1 className={styles.title}>{t.placement.bridgeTitle}</h1>
          <p className={styles.muted}>{t.placement.bridgeBody}</p>
        </div>
        <div className={styles.foot}>
          <Button
            block
            autoFocus
            onClick={() => setStep(vocabStep(0, nextCheckpoint([], checkpoints(0)) ?? 1, 0))}
          >
            {t.common.continue}
          </Button>
          <Button block variant="ghost" onClick={leave}>
            {t.common.back}
          </Button>
        </div>
      </main>
    )
  }

  const offer = !second && !stayFirst && cityOffer(scores, cityAt(0).stages.length)
  const startUnitId = second
    ? placementStartUnit(second, cityAt(1).ranks, MAX_SKIP_STAGE)
    : stayFirst
      ? (cityAt(0).ranks[0]?.units[0] ?? FIRST_UNIT)
      : placementStartUnit(scores, cityAt(0).ranks, firstCityCap(scores))
  const startIndex = Math.max(0, unitOrder.indexOf(startUnitId))
  const startUnit = units[startIndex]
  const skipped = units.slice(0, startIndex)
  const startCity = unitCity(startUnitId)
  const cityName = CITIES.find((city) => city.id === startCity)?.name ?? ''
  const takeSecond = () => {
    const next: PlacementScores = {
      kanaVerified: true,
      hiragana: scores.hiragana,
      katakana: scores.katakana,
      stages: [],
      units: [],
    }
    setSecond(next)
    setStep(vocabStep(1, nextCheckpoint([], checkpoints(1)) ?? 1, 1000))
  }

  const begin = async () => {
    setBusy(true)
    progressService.chooseKanaStart()
    await progressService.applyPlacement({
      startUnit: startUnitId,
      skippedUnitIds: skipped.map((unit) => unit.id),
      knownScripts: [],
      knownKanaIds: [],
    })
    const [rare] = placementCostumes(course, startUnitId)
    if (rare) setStep({ part: 'celebrate', item: rare })
    else navigate(arriveAt(startUnitId), { replace: true })
  }

  if (step.part === 'celebrate') {
    return (
      <SkipCelebration
        item={step.item}
        unit={startUnit}
        onStart={async (wear) => {
          if (wear) await progressService.setWear(step.item)
          navigate(arriveAt(startUnitId), { replace: true })
        }}
      />
    )
  }

  const row = (key: string, label: string, level: keyof typeof LEVEL_ICON) => (
    <li key={key} className={styles.scoreRow}>
      <span className={cx(styles.scoreIcon, styles[level])}>
        <Icon name={LEVEL_ICON[level]} size={16} strokeWidth={3} />
      </span>
      <span className={styles.scoreLabel}>{label}</span>
    </li>
  )

  return (
    <main className={styles.screen}>
      <div className={styles.body}>
        <Cat mood={skipped.length > 0 ? 'cheer' : 'happy'} size={160} label="" />
        <span className={styles.micro}>
          {offer ? t.placement.offerChip(cityAt(0).name) : t.placement.resultTitle}
        </span>
        <h1 className={styles.title}>
          {offer
            ? t.placement.offerTitle(cityAt(1).name)
            : !startUnit
              ? t.placement.resultBeginner
              : startCity !== FIRST_CITY
                ? t.placement.resultStartCity(cityName, startUnit.code, startUnit.title)
                : t.placement.resultStart(startUnit.code, startUnit.title)}
        </h1>
        {offer && <p className={styles.muted}>{t.placement.offerBody(cityAt(0).name)}</p>}
        <ul className={styles.scores}>
          {([0, 1] as const).flatMap((city) =>
            [...((city === 1 ? second : scores)?.stages ?? [])]
              .sort((a, b) => a.stage - b.stage)
              .map((score) =>
                row(
                  `tahap-${city}-${score.stage}`,
                  (city === 1 ? `${cityAt(1).name} · ` : '') +
                    t.placement.stageScore(
                      score.stage,
                      stageAt(city, score.stage)?.title ?? '',
                      score.correct,
                      score.total,
                    ),
                  stagePassed(score) ? 'fluent' : 'none',
                ),
              ),
          )}
          {[...(scores.units ?? []), ...(second?.units ?? [])].map((score) =>
            row(
              `unit-${score.unit}`,
              t.placement.unitScore(
                unitCode(score.unit),
                units.find((unit) => unit.id === score.unit)?.title ?? '',
                score.correct,
                score.total,
              ),
              unitPassed(score) ? 'fluent' : 'none',
            ),
          )}
        </ul>
        {!offer && skipped.length > 0 && (
          <p className={styles.muted}>
            {startCity === FIRST_CITY
              ? t.placement.skipped(skipped.at(-1)?.code ?? '')
              : t.placement.skippedCity(
                  cityAt(0).name,
                  cityName,
                  skipped.filter((unit) => unitCity(unit.id) === startCity).at(-1)?.code ?? '',
                )}
          </p>
        )}
      </div>
      <div className={styles.foot}>
        {offer ? (
          <>
            <Button block onClick={takeSecond} autoFocus>
              {t.placement.offerYes(cityAt(1).name)}
            </Button>
            <Button block variant="ghost" onClick={() => setStayFirst(true)}>
              {t.placement.offerNo(cityAt(0).name)}
            </Button>
          </>
        ) : (
          <Button block onClick={begin} loading={busy} autoFocus>
            {t.common.start}
          </Button>
        )}
        {!offer && skipped.length > 0 && (
          <Button block variant="ghost" onClick={beginner}>
            {t.placement.fromStart}
          </Button>
        )}
      </div>
    </main>
  )
}

export function Placement() {
  const content = useAsync(() => contentService.getPlacement(), [])
  if (content.status !== 'ready' || !content.data) return <Loading />
  return <PlacementTest content={content.data} />
}
