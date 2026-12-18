import { useState } from 'react'
import type { PlayerResult } from '@/components/player/LessonPlayer'
import { Button } from '@/components/ui'
import { bestCombo } from '@/domain/combo'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { resultStats, newItemsText } from './format'
import { MilestoneHandoff } from './Milestone'
import { Summary, SummaryButton, type LearningProgress } from './Summary'

export function PawSummary({
  number,
  milestone,
  play,
  outcome,
  learning,
  questionCount,
  onContinue,
}: {
  number: number
  milestone: boolean
  play: PlayerResult
  outcome: Outcome
  learning: LearningProgress
  questionCount: number
  onContinue: () => void
}) {
  const [guiding, setGuiding] = useState(false)
  if (guiding)
    return (
      <MilestoneHandoff title={t.milestone.start}>
        <Button block autoFocus onClick={onContinue}>
          {t.common.continue}
        </Button>
      </MilestoneHandoff>
    )
  return (
    <Summary
      title={
        milestone
          ? t.milestone.pawPassed(number)
          : play.perfect
            ? t.summary.perfectTitle
            : t.summary.title
      }
      subtitle={t.paw01.wrongAttempts(play.answers.filter((answer) => !answer.correct).length)}
      showSubtitle
      perfect={play.perfect}
      celebrate={milestone}
      combo={bestCombo(play.answers)}
      accuracy={play.accuracy}
      outcome={outcome}
      learning={learning}
      stats={resultStats({ ...play, xp: outcome.xpGained, questions: questionCount })}
      items={newItemsText(outcome.newItems)}
      actions={
        <SummaryButton onClick={milestone ? () => setGuiding(true) : onContinue}>
          {t.common.continue}
        </SummaryButton>
      }
    />
  )
}
