import { useState } from 'react'
import { useNavigate } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button, Cat, Icon, type IconName } from '@/components/ui'
import type { KanaScript, PlacementContent, Question } from '@/domain/content'
import { placementCostumes, UNIT_COSTUMES, type CostumeId } from '@/domain/costume'
import { allUnits } from '@/domain/courseView'
import {
  canTakeVocab,
  KANA_TIERS,
  kanaLevel,
  knownScripts,
  nextCheckpoint,
  nextTier,
  placementStartUnit,
  stagePassed,
  tierPassed,
  tiersPassed,
  TIER_SIZE,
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
import { t } from '@/strings/id'
import { Loading } from '../lesson/NotReady'
import { SkipCelebration } from './SkipCelebration'
import styles from './Placement.module.css'

type Step =
  | { part: 'kana'; script: KanaScript; tier: KanaTier; questions: Question[]; round: number }
  | { part: 'bridge' }
  | { part: 'vocab'; stage: number; questions: Question[]; round: number }
  | { part: 'result' }
  | { part: 'celebrate'; costume: CostumeId }

/** Perkiraan soal kosakata untuk bilah kemajuan: biasanya tiga pos tahap. */
const VOCAB_ESTIMATE = 12

const correctCount = (result: PlayerResult) =>
  result.answers.filter((answer) => answer.correct).length

const correctItems = (result: PlayerResult) =>
  result.answers.filter((answer) => answer.correct).flatMap((answer) => answer.itemIds)

const units = allUnits(course)
const unitOrder = units.map((unit) => unit.id)
const stageUnits = course.stages.map((stage) => ({
  id: stage.id,
  units: stage.units.map((unit) => unit.id),
}))
const firstLessonOf = (unitId: string) =>
  units.find((unit) => unit.id === unitId)?.lessons[0]?.id ?? 'u1-l1'

const LEVEL_ICON: Record<KanaLevel, IconName> = { fluent: 'check', partial: 'star', none: 'close' }

function PlacementTest({ content }: { content: PlacementContent }) {
  // Tes kosakata hanya untuk tahap yang punya pos soal; unit mulai dihitung dari seluruh jalur.
  const checkpoints = content.kosakata.map((group) => group.stage)
  const navigate = useNavigate()
  const { user } = useAppState()
  const withKatakana = user?.onboarding?.kana === 'both'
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
    questions: content.kosakata.find((group) => group.stage === stage)?.questions ?? [],
  })
  const [step, setStep] = useState<Step>(() => kanaStep('hira', 'dasar', 0))
  const [scores, setScores] = useState<PlacementScores>({
    hiragana: [],
    katakana: withKatakana ? [] : null,
    stages: [],
  })
  const [knownKana, setKnownKana] = useState<string[]>([])
  const [answered, setAnswered] = useState(0)
  const [busy, setBusy] = useState(false)

  const beginner = () =>
    navigate(`/pelajaran/${firstLessonOf(unitOrder[0] ?? 'u1')}`, { replace: true })

  const remaining = () => {
    const kanaLeft = (list: TierScore[] | null) =>
      list && nextTier(list) ? (KANA_TIERS.length - list.length) * TIER_SIZE : 0
    return (
      kanaLeft(scores.hiragana) +
      kanaLeft(scores.katakana) +
      Math.max(4, VOCAB_ESTIMATE - scores.stages.length * 4)
    )
  }

  if (step.part === 'kana' || step.part === 'vocab') {
    const total = answered + Math.max(remaining(), step.questions.length)
    const label =
      step.part === 'kana'
        ? t.placement.tierPart(
            t.placement.parts[step.script === 'hira' ? 'hiragana' : 'katakana'],
            t.placement.tiers[step.tier],
          )
        : t.placement.stagePart(step.stage)
    return (
      <LessonPlayer
        key={`${step.part}-${step.round}`}
        questions={step.questions}
        items={itemsById}
        mode="placement"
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
            else if (step.script === 'hira' && next.katakana)
              setStep(kanaStep('kata', 'dasar', round))
            else setStep(canTakeVocab(next) ? { part: 'bridge' } : { part: 'result' })
            return
          }
          const list = [
            ...scores.stages,
            { stage: step.stage, correct, total: step.questions.length },
          ]
          setScores({ ...scores, stages: list })
          const stage = nextCheckpoint(list, checkpoints)
          setStep(stage ? vocabStep(stage, round) : { part: 'result' })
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
    else navigate(`/pelajaran/${firstLessonOf(startUnitId)}`, { replace: true })
  }

  if (step.part === 'celebrate') {
    return (
      <SkipCelebration
        costume={step.costume}
        bonus={skipped.flatMap((unit) => UNIT_COSTUMES[unit.id] ?? [])}
        unit={startUnit}
        onStart={async (wear) => {
          if (wear) await progressService.setCostume(step.costume)
          navigate(`/pelajaran/${firstLessonOf(startUnitId)}`, { replace: true })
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
                  course.stages.find((stage) => stage.id === score.stage)?.title ?? '',
                  score.correct,
                  score.total,
                ),
                stagePassed(score) ? 'fluent' : 'none',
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
