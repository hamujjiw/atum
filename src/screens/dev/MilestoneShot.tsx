import { useNavigate, useSearchParams } from 'react-router'
import { Button } from '@/components/ui'
import { TICKET_PASS } from '@/domain/city'
import { KANA_GROUPS } from '@/domain/kanaGate'
import { course } from '@/services/local/contentService'
import type { TestOutcome } from '@/services/types'
import { t } from '@/strings'
import { Milestone, MilestoneHandoff } from '../lesson/Milestone'
import { TicketFailed, TicketPassed } from '../lesson/TicketPassed'
import { UnitPassed } from '../lesson/UnitPassed'
import { KanaMilestoneHandoff } from '../kana/KanaMilestoneHandoff'
import { PawSummary } from '../lesson/PawSummary'

/** Demo-only fixtures use the actual result components without saving progress. */
export function MilestoneShot({ kind, streak = false }: { kind: string; streak?: boolean }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const go = () => navigate('/belajar')
  const outcome: TestOutcome = {
    passed: true,
    score: 1,
    xpGained: 50,
    xpTotal: 1190,
    newItems: { kana: 0, kanji: 0, vocab: 0, pattern: 0 },
    goal: { before: 1, done: 2, target: 3, reachedNow: false },
    streak: { current: 7, increased: streak },
    badges: [],
    kobanGained: 30,
    kobanToday: 8,
    kobanBefore: 8,
    kobanCapped: false,
  }
  if (kind === 'paw')
    return (
      <PawSummary
        number={1}
        milestone
        play={{
          accuracy: 1,
          perfect: true,
          durationMs: 198000,
          answers: Array.from({ length: 11 }, (_, index) => ({
            questionId: `paw-palm-${index}`,
            itemIds: [],
            correct: true,
          })),
        }}
        outcome={outcome}
        learning={{ label: t.paw01.title, kind: 'steps', before: 11, done: 12, total: 13 }}
        questionCount={11}
        onContinue={go}
      />
    )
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
  if (ticket) {
    if (params.get('fail') === '1') {
      return (
        <TicketFailed
          title={t.ticket.failedTitle('Hiroshima')}
          origin="Fukuoka"
          originJp="福岡"
          originLevel="N5"
          destination="Hiroshima"
          destinationJp="広島"
          destinationLevel="N5"
          correct={14}
          total={20}
          passScore={TICKET_PASS}
          outcome={{
            ...outcome,
            score: 0.7,
            xpGained: 0,
            kobanGained: 0,
            goal: { ...outcome.goal, before: outcome.goal.target, done: outcome.goal.target },
          }}
          onBack={go}
        />
      )
    }
    return (
      <TicketPassed
        title={t.ticket.passedTitle('Hiroshima')}
        origin="Fukuoka"
        originJp="福岡"
        originLevel="N5"
        destination="Hiroshima"
        destinationJp="広島"
        destinationLevel="N5"
        correct={20}
        total={20}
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
  }
  const title = kana ? t.kanaGate.passed : t.placement.cityPassed('Fukuoka')
  const detail = kana ? t.kanaGate.mastered(KANA_GROUPS.length) : t.placement.cityScore(30, 30)
  if (kana)
    return (
      <Milestone title={title} accuracy={1} perfect detail={detail}>
        <KanaMilestoneHandoff>
          <Button block onClick={go}>
            {t.kanaGate.basics}
          </Button>
        </KanaMilestoneHandoff>
      </Milestone>
    )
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
