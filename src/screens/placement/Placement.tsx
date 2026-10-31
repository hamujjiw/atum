import { useState } from 'react'
import { useNavigate } from 'react-router'
import { arrivalPath, cityOfStage, FIRST_CITY, FIRST_UNIT } from '@/domain/city'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button, Cat, Icon, type IconName } from '@/components/ui'
import type { KanaScript, PlacementContent, Question } from '@/domain/content'
import { ownedCostumes, placementCostumes, type CostumeId } from '@/domain/costume'
import { allUnits } from '@/domain/courseView'
import {
  canTakeVocab,
  KANA_TIERS,
  kanaLevel,
  knownScripts,
  nextCheckpoint,
  nextTier,
  nextUnitProbe,
  placementStartUnit,
  probeUnits,
  stagePassed,
  tierPassed,
  tiersPassed,
  MAX_SKIP_STAGE,
  STAGE_PASS,
  STAGE_SIZE,
  TIER_PASS,
  TIER_SIZE,
  UNIT_PASS,
  UNIT_PROBE_SIZE,
  unitPassed,
  unitProbeQuestions,
  type KanaLevel,
  type KanaTier,
  type PlacementScores,
  type TierScore,
} from '@/domain/placement'
import { kanaTierQuestions, tierCells } from '@/domain/placementKana'
import { useAppState } from '@/hooks/useAppState'
import { useAsync } from '@/hooks/useAsync'
import { cx } from '@/lib/cx'
import { contentService, progressService } from '@/services'
import { course, itemsById, kanaTable } from '@/services/local/contentService'
import { t } from '@/strings'
import { Loading } from '../lesson/NotReady'
import { SkipCelebration } from './SkipCelebration'
import styles from './Placement.module.css'

type Step =
  | { part: 'kana'; script: KanaScript; tier: KanaTier; questions: Question[]; round: number }
  | { part: 'bridge' }
  | { part: 'vocab'; stage: number; questions: Question[]; round: number }
  | { part: 'unit'; unit: string; questions: Question[]; round: number }
  | { part: 'loading' }
  | { part: 'result' }
  | { part: 'celebrate'; costume: CostumeId }

/** Perkiraan soal kosakata untuk bilah kemajuan: biasanya tiga pos tahap, lalu dua atau tiga unit. */
const VOCAB_ESTIMATE = 3 * STAGE_SIZE
const UNIT_ESTIMATE = 3 * UNIT_PROBE_SIZE

const correctCount = (result: PlayerResult) =>
  result.answers.filter((answer) => answer.correct).length

const correctItems = (result: PlayerResult) =>
  result.answers.filter((answer) => answer.correct).flatMap((answer) => answer.itemIds)

const units = allUnits(course)
const unitOrder = units.map((unit) => unit.id)
// Pos tahap memakai urutan tahap di jalur belajar (1 = Kota 1 Tahap 1), bukan id tahapnya, supaya tahap Kota 1
// yang ber-id 17 sampai 19 tetap diuji berurutan. MAX_SKIP_STAGE 4 berarti paling jauh melewati Kota 1.
const stageUnits = course.stages.map((stage, index) => ({
  id: index + 1,
  units: stage.units.map((unit) => unit.id),
}))
const rankOf = (stageId: number) => course.stages.findIndex((stage) => stage.id === stageId) + 1
const stageAt = (rank: number) => course.stages[rank - 1]
/** Layar tiba kota tempat pengguna mulai, lalu pelajaran pertamanya. */
const arriveAt = (unitId: string) => {
  const stage = course.stages.find((entry) => entry.units.some((unit) => unit.id === unitId))
  return arrivalPath(
    `/pelajaran/${firstLessonOf(unitId)}`,
    stage ? cityOfStage(course, stage) : FIRST_CITY,
  )
}
const unitCode = (unitId: string) => units.find((unit) => unit.id === unitId)?.code ?? ''
const firstLessonOf = (unitId: string) =>
  units.find((unit) => unit.id === unitId)?.lessons[0]?.id ?? `${FIRST_UNIT}-l1`

const LEVEL_ICON: Record<KanaLevel, IconName> = { fluent: 'check', partial: 'star', none: 'close' }

function PlacementTest({ content }: { content: PlacementContent }) {
  // Tes kosakata hanya untuk tahap yang punya pos soal; unit mulai dihitung dari seluruh jalur.
  const checkpoints = content.kosakata
    .map((group) => rankOf(group.stage))
    .filter((rank) => rank > 0 && rank <= MAX_SKIP_STAGE)
    .sort((a, b) => a - b)
  const navigate = useNavigate()
  const { user, progress } = useAppState()
  const kanaStep = (script: KanaScript, tier: KanaTier, round: number): Step => ({
    part: 'kana',
    script,
    tier,
    round,
    questions: kanaTierQuestions(kanaTable, script, tier, content.readingWords[script]),
  })
  const vocabStep = (stage: number, round: number): Step => ({
    part: 'vocab',
    stage,
    round,
    questions:
      content.kosakata.find((group) => group.stage === stageAt(stage)?.id)?.questions ?? [],
  })
  const [step, setStep] = useState<Step>(() => kanaStep('hira', 'dasar', 0))
  const [scores, setScores] = useState<PlacementScores>({
    hiragana: [],
    katakana: [],
    stages: [],
    units: [],
  })
  const [knownKana, setKnownKana] = useState<string[]>([])
  const [answered, setAnswered] = useState(0)
  const [busy, setBusy] = useState(false)

  const beginner = () =>
    navigate(arriveAt(unitOrder[0] ?? FIRST_UNIT), {
      replace: true,
    })

  const remaining = () => {
    const kanaLeft = (list: TierScore[] | null) =>
      list && nextTier(list) ? (KANA_TIERS.length - list.length) * TIER_SIZE : 0
    return (
      kanaLeft(scores.hiragana) +
      kanaLeft(scores.katakana) +
      Math.max(STAGE_SIZE, VOCAB_ESTIMATE - scores.stages.length * STAGE_SIZE) +
      Math.max(UNIT_PROBE_SIZE, UNIT_ESTIMATE - (scores.units?.length ?? 0) * UNIT_PROBE_SIZE)
    )
  }

  // Sesudah pos tahap: uji unit di tahap awal satu per satu sampai unit mulainya ketemu.
  const probeNext = (next: PlacementScores, round: number) => {
    const unit = nextUnitProbe(probeUnits(next, stageUnits), next.units ?? [])
    if (!unit) {
      setStep({ part: 'result' })
      return
    }
    setStep({ part: 'loading' })
    void contentService.getUnit(unit).then((content) => {
      const questions = unitProbeQuestions(content?.test?.questions ?? [])
      if (questions.length > 0) {
        setStep({ part: 'unit', unit, questions, round })
        return
      }
      // Unit tanpa soal ulangan dianggap dikuasai supaya pencarian tetap berjalan.
      const units = [...(next.units ?? []), { unit, correct: 1, total: 1 }]
      const scored = { ...next, units }
      setScores(scored)
      probeNext(scored, round)
    })
  }

  if (step.part === 'loading') return <Loading />

  if (step.part === 'kana' || step.part === 'vocab' || step.part === 'unit') {
    const total = answered + Math.max(remaining(), step.questions.length)
    const label =
      step.part === 'kana'
        ? t.placement.tierPart(
            t.placement.parts[step.script === 'hira' ? 'hiragana' : 'katakana'],
            t.placement.tiers[step.tier],
          )
        : step.part === 'vocab'
          ? t.placement.stagePart(step.stage)
          : t.placement.unitPart(unitCode(step.unit))
    return (
      <LessonPlayer
        key={`${step.part}-${step.round}`}
        questions={step.questions}
        items={itemsById}
        mode="placement"
        passMark={Math.min(
          step.part === 'kana' ? TIER_PASS : step.part === 'vocab' ? STAGE_PASS : UNIT_PASS,
          step.questions.length,
        )}
        label={label}
        progressRange={[answered / total, (answered + step.questions.length) / total]}
        onExit={beginner}
        onFinish={(result) => {
          setAnswered(answered + step.questions.length)
          const correct = correctCount(result)
          const round = step.round + 1
          if (step.part === 'kana') {
            const score = { tier: step.tier, correct, total: step.questions.length }
            const key = step.script === 'hira' ? 'hiragana' : 'katakana'
            const list = [...(scores[key] ?? []), score]
            const next = { ...scores, [key]: list }
            setScores(next)
            const passedCells = tierPassed(score)
              ? tierCells(kanaTable, step.script, step.tier).map((cell) => cell.id)
              : []
            setKnownKana([...knownKana, ...correctItems(result), ...passedCells])
            const tier = nextTier(list)
            if (tier) setStep(kanaStep(step.script, tier, round))
            else if (step.script === 'hira' && next.katakana && tiersPassed(list) > 0)
              setStep(kanaStep('kata', 'dasar', round))
            else {
              // Hiragana dasar gagal: katakana tidak diuji, mulai dari awal.
              if (step.script === 'hira' && tiersPassed(list) === 0)
                setScores({ ...next, katakana: null })
              setStep(canTakeVocab(next) ? { part: 'bridge' } : { part: 'result' })
            }
            return
          }
          if (step.part === 'unit') {
            const units = [
              ...(scores.units ?? []),
              { unit: step.unit, correct, total: step.questions.length },
            ]
            const next = { ...scores, units }
            setScores(next)
            probeNext(next, round)
            return
          }
          const list = [
            ...scores.stages,
            { stage: step.stage, correct, total: step.questions.length },
          ]
          const next = { ...scores, stages: list }
          setScores(next)
          const stage = nextCheckpoint(list, checkpoints)
          if (stage) setStep(vocabStep(stage, round))
          else probeNext(next, round)
        }}
      />
    )
  }

  if (step.part === 'bridge') {
    return (
      <main className={styles.screen}>
        <div className={styles.body}>
          <Cat stage="bayi" mood="cheer" size={170} label="" />
          <span className={styles.micro}>{t.placement.bridgeChip}</span>
          <h1 className={styles.title}>{t.placement.bridgeTitle}</h1>
          <p className={styles.muted}>{t.placement.bridgeBody}</p>
        </div>
        <div className={styles.foot}>
          <Button
            block
            autoFocus
            onClick={() => setStep(vocabStep(nextCheckpoint([], checkpoints) ?? 1, 0))}
          >
            {t.common.continue}
          </Button>
          <Button block variant="ghost" onClick={() => setStep({ part: 'result' })}>
            {t.placement.skipVocab}
          </Button>
        </div>
      </main>
    )
  }

  const scripts = knownScripts(scores)
  const startUnitId = placementStartUnit(scores, stageUnits)
  const startIndex = Math.max(0, unitOrder.indexOf(startUnitId))
  const startUnit = units[startIndex]
  const skipped = units.slice(0, startIndex)
  const uniqueKana = [...new Set(knownKana)]

  const begin = async () => {
    setBusy(true)
    await progressService.applyPlacement({
      startUnit: startUnitId,
      skippedUnitIds: skipped.map((unit) => unit.id),
      knownScripts: scripts,
      knownKanaIds: uniqueKana,
    })
    const [rare] = placementCostumes(course, startUnitId)
    if (rare) setStep({ part: 'celebrate', costume: rare })
    else navigate(arriveAt(startUnitId), { replace: true })
  }

  if (step.part === 'celebrate') {
    return (
      <SkipCelebration
        costume={step.costume}
        bonus={ownedCostumes(course, progress, user?.createdAt ?? 0).filter(
          (costume) => costume !== step.costume,
        )}
        unit={startUnit}
        onStart={async (wear) => {
          if (wear) await progressService.setCostume(step.costume)
          navigate(arriveAt(startUnitId), { replace: true })
        }}
      />
    )
  }

  const row = (key: string, label: string, level: KanaLevel) => (
    <li key={key} className={styles.scoreRow}>
      <span className={cx(styles.scoreIcon, styles[level])}>
        <Icon name={LEVEL_ICON[level]} size={16} strokeWidth={3} />
      </span>
      <span className={styles.scoreLabel}>{label}</span>
    </li>
  )

  const scriptRow = (script: KanaScript, list: TierScore[] | null) => {
    if (!list) return null
    const name = t.placement.parts[script === 'hira' ? 'hiragana' : 'katakana']
    return row(
      script,
      t.placement.tierScore(name, tiersPassed(list), KANA_TIERS.length),
      kanaLevel(list),
    )
  }

  const scriptNote = (script: KanaScript, list: TierScore[] | null) => {
    if (!list) return null
    const name = t.placement.parts[script === 'hira' ? 'hiragana' : 'katakana']
    const passed = tiersPassed(list)
    if (passed === KANA_TIERS.length) return t.placement.kanaFluent(name)
    if (passed > 0) {
      const tiers = KANA_TIERS.slice(0, passed).map((tier) => t.placement.tiers[tier])
      return t.placement.kanaTierNote(name, tiers, t.placement.tiers[KANA_TIERS[passed] ?? 'dasar'])
    }
    const count = uniqueKana.filter((id) => id.startsWith(`kana:${script}:`)).length
    return count > 0 ? t.placement.kanaPartial(count, name.toLowerCase()) : null
  }
  const notes = [scriptNote('hira', scores.hiragana), scriptNote('kata', scores.katakana)].filter(
    (note): note is string => note !== null,
  )

  return (
    <main className={styles.screen}>
      <div className={styles.body}>
        <Cat
          stage="bayi"
          mood={skipped.length > 0 || scripts.length > 0 ? 'cheer' : 'happy'}
          size={160}
          label=""
        />
        <span className={styles.micro}>{t.placement.resultTitle}</span>
        <h1 className={styles.title}>
          {startUnit
            ? t.placement.resultStart(startUnit.code, startUnit.title)
            : t.placement.resultBeginner}
        </h1>
        <ul className={styles.scores}>
          {scriptRow('hira', scores.hiragana)}
          {scriptRow('kata', scores.katakana)}
          {[...scores.stages]
            .sort((a, b) => a.stage - b.stage)
            .map((score) =>
              row(
                `tahap-${score.stage}`,
                t.placement.stageScore(
                  score.stage,
                  stageAt(score.stage)?.title ?? '',
                  score.correct,
                  score.total,
                ),
                stagePassed(score) ? 'fluent' : 'none',
              ),
            )}
          {(scores.units ?? []).map((score) =>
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
        <p className={styles.muted}>
          {notes.length > 0 ? notes.join(' ') : t.placement.kanaFromStart}
        </p>
        {skipped.length > 0 && (
          <p className={styles.muted}>{t.placement.skipped(skipped.at(-1)?.code ?? '')}</p>
        )}
      </div>
      <div className={styles.foot}>
        <Button block onClick={begin} loading={busy} autoFocus>
          {t.common.start}
        </Button>
        {(skipped.length > 0 || scripts.length > 0) && (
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
