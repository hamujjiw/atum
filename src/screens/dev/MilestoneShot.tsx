import { useNavigate } from 'react-router'
import { Button } from '@/components/ui'
import { KANA_GROUPS } from '@/domain/kanaGate'
import { course } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { Milestone, MilestoneHandoff, TicketPassed } from '../lesson/Milestone'
import { UnitPassed } from '../lesson/UnitPassed'

/** Demo-only fixtures use the actual result components without saving progress. */
export function MilestoneShot({ kind }: { kind: string }) {
  const navigate = useNavigate()
  const go = () => navigate('/belajar')
  const outcome: TestOutcome = {
    passed: true,
    score: 1,
    xpGained: 50,
    xpTotal: 1190,
    newItems: { kana: 0, kanji: 0, vocab: 0, pattern: 0 },
    goal: { before: 1, done: 2, target: 3, reachedNow: false },
    streak: { current: 7, increased: true },
    badges: [],
    kobanGained: 30,
    kobanToday: 8,
    kobanBefore: 8,
    kobanCapped: false,
  }
  if (kind === 'skip')
    return (
      <UnitPassed
        label={t.skipStage.passedLabel}
        title={t.skipStage.passedTitle(2)}
        count={{ label: t.unitPassed.units, value: 2 }}
        next={course.stages[1]?.units[0] ?? null}
        outcome={outcome}
        perfect
        nextLabel={t.common.continue}
        onNext={go}
        onMap={go}
      />
    )
  const kana = kind === 'kana'
  const ticket = kind === 'ticket'
  if (ticket)
    return (
      <TicketPassed
        title={t.ticket.passedTitle('Hiroshima')}
        destination="Hiroshima"
        perfect
        outcome={outcome}
        stats={[
          { label: t.summary.xp, value: '+50', tone: 'xp' },
          { label: t.summary.score, value: '100%', tone: 'acc' },
          { label: t.summary.time, value: '3:18', tone: 'time' },
        ]}
        onBoard={go}
      />
    )
  const title = kana ? t.kanaGate.passed : t.placement.cityPassed('Fukuoka')
  const detail = kana ? t.kanaGate.mastered(KANA_GROUPS.length) : t.placement.cityScore(30, 30)
  return (
    <Milestone title={title} accuracy={1} perfect detail={detail}>
      <MilestoneHandoff title={kana ? t.milestone.choose : t.milestone.city('Hiroshima')}>
        <Button block onClick={go}>
          {kana ? t.kanaGate.basics : t.placement.startNextCity('Hiroshima')}
        </Button>
        {kana && (
          <Button block variant="secondary" onClick={() => navigate('/tes')}>
            {t.kanaGate.findLevel}
          </Button>
        )}
        {!kana && (
          <Button block variant="ghost" onClick={() => navigate('/tes')}>
            {t.placement.testNextCity('Hiroshima')}
          </Button>
        )}
      </MilestoneHandoff>
    </Milestone>
  )
}
