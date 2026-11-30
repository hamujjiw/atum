import { Button } from '@/components/ui'
import type { UnitMeta } from '@/domain/content'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { Milestone, MilestoneHandoff } from './Milestone'

interface UnitPassedProps {
  label: string
  title: string
  count: { label: string; value: number }
  next: UnitMeta | null
  outcome: TestOutcome
  nextLabel: string
  canDo?: string
  perfect?: boolean
  onNext: () => void
  onMap: () => void
}

export function UnitPassed({
  label,
  title,
  count,
  next,
  outcome,
  nextLabel,
  canDo,
  perfect = false,
  onNext,
  onMap,
}: UnitPassedProps) {
  return (
    <Milestone
      title={title}
      label={label}
      accuracy={outcome.score}
      perfect={perfect}
      outcome={outcome}
      detail={canDo ? t.unitPassed.canDo(canDo) : undefined}
      stats={[
        { label: t.unitPassed.bonus, value: `+${outcome.xpGained}`, tone: 'xp' },
        { label: t.unitPassed.score, value: `${Math.round(outcome.score * 100)}%`, tone: 'acc' },
        { label: count.label, value: String(count.value), tone: 'time' },
      ]}
    >
      <MilestoneHandoff
        title={
          next
            ? t.milestone.next(`${next.code}\u00a0${next.title.replace(/\s+/g, '\u00a0')}`)
            : t.milestone.start
        }
      >
        <Button block autoFocus onClick={onNext}>
          {nextLabel}
        </Button>
        {next && (
          <Button block variant="ghost" onClick={onMap}>
            {t.unitPassed.backToMap}
          </Button>
        )}
      </MilestoneHandoff>
    </Milestone>
  )
}
