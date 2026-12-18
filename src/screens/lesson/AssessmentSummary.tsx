import { useState, type ComponentProps } from 'react'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button, Cat, Icon } from '@/components/ui'
import { assessmentEvidence, type AssessmentSkill } from '@/domain/assessment'
import type { Question } from '@/domain/content'
import { cx } from '@/lib/cx'
import { delay } from '@/lib/motion'
import { itemsById } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { formatDuration } from './format'
import { Summary } from './Summary'
import { MilestoneHandoff } from './Milestone'
import styles from './AssessmentSummary.module.css'

interface AssessmentSummaryProps {
  label: string
  title: string
  coverage: string
  canDo?: string
  destination?: string
  outcome: TestOutcome
  result: PlayerResult
  questions: Question[]
  passScore: number
  /** Batas minimal per keterampilan (null/0 berarti tidak ada syarat terpisah); kosong memakai `passScore`. */
  skillCutoffs?: Partial<Record<AssessmentSkill, number | null>>
  gold?: boolean
  trophy?: boolean
  nextLabel?: string
  gradeTyped?: ComponentProps<typeof LessonPlayer>['gradeTyped']
  onRetry: () => void
  onMap: () => void
}

/** The lesson's score → progress → streak → rewards sequence, with evidence from this test. */
export function AssessmentSummary({
  label,
  title,
  coverage,
  canDo,
  destination,
  outcome,
  result,
  questions,
  passScore,
  skillCutoffs,
  gold = false,
  trophy = false,
  nextLabel,
  gradeTyped,
  onRetry,
  onMap,
}: AssessmentSummaryProps) {
  const [reviewing, setReviewing] = useState(false)
  const [reviewed, setReviewed] = useState(false)
  const [guiding, setGuiding] = useState(false)
  const evidence = assessmentEvidence(questions, result.answers)
  const score = Math.round(outcome.score * 100)
  const passPercent = Math.round(passScore * 100)
  const before =
    outcome.previousBest === undefined ? undefined : Math.round(outcome.previousBest * 100)
  const gain = outcome.previousBest === undefined ? 0 : (outcome.score - outcome.previousBest) * 100
  const isFirst = before === undefined
  const isImproved = gain > 0
  const recordText = isFirst
    ? t.assessment.first
    : isImproved
      ? t.assessment.newBest(gain)
      : outcome.score === outcome.previousBest
        ? t.assessment.sameBest
        : t.assessment.best(before)
  const pill = (
    <span className={cx(styles.label, gold && styles.gold)}>
      <Icon name="seal" size={14} />
      {label}
    </span>
  )
  const showCoverage = coverage !== label
  const cutoffFor = (skill: AssessmentSkill): number | null => {
    const raw = skillCutoffs ? (skillCutoffs[skill] ?? null) : passScore
    return raw !== null && raw > 0 && raw < 1 ? raw : null
  }
  const activeCutoffPercents = [
    ...new Set(
      evidence.skills
        .map(({ skill }) => cutoffFor(skill))
        .filter((value): value is number => value !== null)
        .map((value) => Math.round(value * 100)),
    ),
  ]

  if (guiding)
    return (
      <MilestoneHandoff title={destination ? t.milestone.next(destination) : t.milestone.start}>
        <Button block autoFocus onClick={onMap}>
          {nextLabel ?? (gold ? t.summary.backToMap : t.common.continue)}
        </Button>
      </MilestoneHandoff>
    )

  return (
    <>
      <div hidden={reviewing}>
        <Summary
          paused={reviewing}
          title={outcome.passed ? title : t.assessment.notYet}
          eyebrow={pill}
          outcome={outcome}
          mood={outcome.passed ? 'cheer' : 'sad'}
          celebrate={outcome.passed}
          trophy={outcome.passed && trophy}
          accuracy={outcome.score}
          perfect={result.perfect}
          scoreLabel={t.summary.score}
          scoreTone={outcome.passed ? 'success' : 'primary'}
          stats={[
            { label: t.summary.xp, value: String(outcome.xpGained), tone: 'xp' },
            { label: t.summary.score, value: `${score}%`, tone: 'acc' },
            { label: t.summary.time, value: formatDuration(result.durationMs), tone: 'time' },
          ]}
          scoreDetail={
            <p className={cx(styles.scoreDetail, !outcome.passed && styles.scoreDetailWait)}>
              <strong>{t.assessment.correct(evidence.correct, evidence.total)}</strong>
              <span className={styles.scoreDot} aria-hidden="true">
                ·
              </span>
              <span>{t.assessment.target(passPercent)}</span>
            </p>
          }
          progress={
            <section className={styles.evidence} aria-label={t.assessment.skills}>
              <div className={cx(styles.head, !showCoverage && styles.headCenter)}>
                {pill}
                {showCoverage && <span className={styles.coverage}>{coverage}</span>}
              </div>
              <h1 className={styles.title}>{t.assessment.skills}</h1>
              <div
                className={cx(
                  styles.cert,
                  outcome.passed ? styles.certPass : styles.certWait,
                  gold && styles.certGold,
                )}
              >
                <div className={styles.certAccent} aria-hidden="true" />
                <div className={styles.certInner} aria-hidden="true" />
                <div className={styles.stamp} aria-hidden="true">
                  <span
                    className={cx(
                      'notranslate',
                      styles.stampJp,
                      !outcome.passed && styles.stampJpWait,
                    )}
                    lang="ja"
                    translate="no"
                  >
                    {outcome.passed ? '合格' : 'もう一歩'}
                  </span>
                  <span className={styles.stampRule} />
                  <span className={styles.stampText}>
                    {outcome.passed ? t.exam.passed : t.summary.retryTest}
                  </span>
                </div>
                <div className={styles.certBody}>
                  <div className={styles.certHero}>
                    <div className={styles.catHalo} aria-hidden="true">
                      <Cat
                        mood={outcome.passed ? 'cheer' : 'sad'}
                        expression={outcome.passed ? 'starry' : 'shy'}
                        size="100%"
                        label=""
                      />
                    </div>
                    <div className={styles.record}>
                      <strong>{score}%</strong>
                      <span>{t.assessment.correct(evidence.correct, evidence.total)}</span>
                    </div>
                    <span
                      className={cx(
                        styles.change,
                        isFirst && styles.first,
                        isImproved && styles.improved,
                      )}
                    >
                      <Icon name={isImproved || isFirst ? 'star' : 'check'} size={15} />
                      {recordText}
                    </span>
                    {outcome.passed && canDo && (
                      <p className={styles.goal}>{t.unitPassed.canDo(canDo)}</p>
                    )}
                  </div>
                  {evidence.skills.length > 0 && (
                    <>
                      <div className={styles.divider} aria-hidden="true" />
                      <div className={styles.breakdownHead}>
                        <span>{t.assessment.breakdown}</span>
                        {activeCutoffPercents.length === 1 && (
                          <span className={styles.targetLegend}>
                            <span className={styles.legendTick} aria-hidden="true" />
                            {t.assessment.target(activeCutoffPercents[0]!)}
                          </span>
                        )}
                      </div>
                      <div className={styles.skills}>
                        {evidence.skills.map(({ skill, correct, total }, index) => {
                          const ratio = total > 0 ? correct / total : 0
                          const percent = Math.round(ratio * 100)
                          const cutoff = cutoffFor(skill)
                          const cutoffPercent = cutoff === null ? null : Math.round(cutoff * 100)
                          const status =
                            cutoff === null ? 'neutral' : ratio >= cutoff ? 'ok' : 'low'
                          return (
                            <div
                              className={styles.skill}
                              key={skill}
                              data-skill={skill}
                              data-skill-cutoff={
                                cutoffPercent === null ? 'none' : String(cutoffPercent)
                              }
                              data-skill-status={status}
                            >
                              <div className={styles.skillHeading}>
                                <span>{t.assessment.skill[skill]}</span>
                                <div className={styles.skillValues}>
                                  <span className={styles.skillFraction}>
                                    {correct}/{total}
                                  </span>
                                  <span
                                    className={cx(
                                      styles.skillPct,
                                      status === 'ok'
                                        ? styles.skillPctOk
                                        : status === 'low'
                                          ? styles.skillPctLow
                                          : styles.skillPctNeutral,
                                    )}
                                  >
                                    {percent}%
                                  </span>
                                </div>
                              </div>
                              <div
                                className={styles.skillTrack}
                                role="progressbar"
                                aria-label={t.assessment.skill[skill]}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={percent}
                                aria-valuetext={
                                  cutoffPercent !== null
                                    ? `${t.assessment.correct(correct, total)}, ${t.assessment.target(cutoffPercent)}`
                                    : `${t.assessment.correct(correct, total)}, ${t.assessment.noTarget}`
                                }
                              >
                                <span
                                  className={cx(
                                    styles.skillFill,
                                    status === 'ok'
                                      ? styles.fillOk
                                      : status === 'low'
                                        ? styles.fillLow
                                        : styles.fillNeutral,
                                    percent === 0 && styles.fillEmpty,
                                  )}
                                  style={{ width: `${percent}%`, ...delay(index * 80) }}
                                />
                                {cutoffPercent !== null && (
                                  <span
                                    className={styles.skillTick}
                                    style={{ left: `${cutoffPercent}%` }}
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
              {evidence.mistakes.length > 0 ? (
                <Button
                  block
                  variant="secondary"
                  icon={<Icon name={reviewed ? 'check' : 'review'} size={20} />}
                  onClick={() => setReviewing(true)}
                >
                  {reviewed ? t.assessment.reviewed : t.assessment.review(evidence.mistakes.length)}
                </Button>
              ) : null}
            </section>
          }
          actions={
            <>
              <Button
                block
                autoFocus
                onClick={outcome.passed && !gold ? () => setGuiding(true) : onRetry}
              >
                {outcome.passed && !gold ? (nextLabel ?? t.common.continue) : t.summary.retryTest}
              </Button>
              {(!outcome.passed || gold) && (
                <Button
                  block
                  variant="ghost"
                  onClick={outcome.passed ? () => setGuiding(true) : onMap}
                >
                  {t.summary.backToMap}
                </Button>
              )}
            </>
          }
        />
      </div>
      {reviewing && (
        <LessonPlayer
          questions={evidence.mistakes}
          items={itemsById}
          mode="review"
          centerExercises
          retryMistakes={false}
          gradeTyped={gradeTyped}
          label={t.assessment.practice}
          onExit={() => setReviewing(false)}
          onFinish={() => {
            setReviewed(true)
            setReviewing(false)
          }}
        />
      )}
    </>
  )
}
