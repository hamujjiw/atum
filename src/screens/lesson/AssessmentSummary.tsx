import { useState, type ComponentProps } from 'react'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { Button, Card, Icon, ProgressBar } from '@/components/ui'
import { assessmentEvidence } from '@/domain/assessment'
import type { Question } from '@/domain/content'
import { cx } from '@/lib/cx'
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
  const before =
    outcome.previousBest === undefined ? undefined : Math.round(outcome.previousBest * 100)
  const gain = outcome.previousBest === undefined ? 0 : (outcome.score - outcome.previousBest) * 100
  const pill = <span className={cx(styles.label, gold && styles.gold)}>{label}</span>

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
            <p className={styles.scoreDetail}>
              <strong>{t.assessment.correct(evidence.correct, evidence.total)}</strong>
              <span>·</span>
              <span>{t.assessment.target(Math.round(passScore * 100))}</span>
            </p>
          }
          progress={
            <section className={styles.evidence} aria-label={t.assessment.skills}>
              {pill}
              <h1 className={styles.title}>{t.assessment.skills}</h1>
              <div className={styles.record}>
                <strong>{score}%</strong>
                <span>{t.assessment.correct(evidence.correct, evidence.total)}</span>
              </div>
              <span className={cx(styles.change, gain > 0 && styles.improved)}>
                <Icon name={gain > 0 || before === undefined ? 'star' : 'check'} size={20} />
                {before === undefined
                  ? t.assessment.first
                  : gain > 0
                    ? t.assessment.newBest(gain)
                    : outcome.score === outcome.previousBest
                      ? t.assessment.sameBest
                      : t.assessment.best(before)}
              </span>
              <Card className={styles.skills}>
                {evidence.skills.map(({ skill, correct, total }) => (
                  <div className={styles.skill} key={skill}>
                    <div className={styles.skillHeading}>
                      <span>{t.assessment.skill[skill]}</span>
                      <strong>
                        {correct}/{total}
                      </strong>
                    </div>
                    <ProgressBar
                      value={correct / total}
                      label={t.assessment.skill[skill]}
                      valueText={t.assessment.correct(correct, total)}
                      tone={correct === total ? 'success' : 'primary'}
                    />
                  </div>
                ))}
              </Card>
              {coverage !== label && <span className={styles.coverage}>{coverage}</span>}
              {outcome.passed && canDo && (
                <p className={styles.goal}>{t.unitPassed.canDo(canDo)}</p>
              )}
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
