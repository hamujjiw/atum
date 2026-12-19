import { useNavigate, useSearchParams } from 'react-router'
import { Summary, SummaryButton } from '@/screens/lesson/Summary'
import { newItemsText, resultStats } from '@/screens/lesson/format'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { addDays, localDate } from '@/domain/dates'
import { MilestoneShot } from './MilestoneShot'
import { BadgeAwards } from '@/screens/lesson/BadgeCelebration'
import { BADGE_IDS } from '@/domain/progressModel'

/** Pratinjau komponen ringkasan, tanpa menulis progres; hanya tersedia di dev/demo. */
export function SummaryShot() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const mode = params.get('mode') ?? 'paw'
  if (mode === 'badges') {
    const badges =
      params.get('all') === '1'
        ? [...BADGE_IDS]
        : BADGE_IDS.filter((id) => (params.get('ids') ?? 'streak-7').split(',').includes(id))
    return badges.length ? (
      <BadgeAwards badges={badges} onDone={() => navigate('/belajar')} />
    ) : null
  }
  if (mode === 'milestone')
    return (
      <MilestoneShot kind={params.get('kind') ?? 'skip'} streak={params.get('streak') === '1'} />
    )
  const celebration = mode === 'celebration'
  const accuracy = celebration
    ? params.get('result') === 'strong'
      ? 0.92
      : params.get('result') === 'effort'
        ? 0.62
        : 1
    : mode === 'low'
      ? 0.6
      : 0.85
  const perfect =
    (celebration && accuracy === 1) ||
    mode === 'perfect' ||
    mode === 'repeat' ||
    mode === 'unchanged' ||
    mode === 'paw'
  const capped = mode === 'capped'
  const repeat = mode === 'repeat' || mode === 'unchanged'
  const review = mode === 'review' || mode === 'empty' || mode === 'afterGoal'
  const paw = mode === 'paw'
  const reached = mode === 'reached' || repeat || paw
  const afterGoal = mode === 'afterGoal'
  const outcome: Outcome = {
    xpGained: 15,
    xpTotal: 1190,
    newItems: {
      kana: 0,
      kanji: 0,
      vocab: repeat || review ? 0 : 3,
      pattern: repeat || review ? 0 : 1,
    },
    goal: {
      before: afterGoal ? 4 : review ? 2 : 1,
      done: afterGoal ? 4 : 2,
      target: afterGoal ? 4 : reached ? 2 : 3,
      reachedNow: reached,
    },
    streak: { current: Number(params.get('days') ?? 7), increased: params.get('streak') !== '0' },
    badges: params.has('badges')
      ? BADGE_IDS.filter((id) => params.get('badges')!.split(',').includes(id))
      : reached
        ? ['streak-7']
        : [],
    kobanGained: capped || mode === 'empty' || afterGoal ? 0 : reached ? 27 : 7,
    kobanToday: capped ? 15 : 7,
    kobanBefore: capped ? 15 : 0,
    kobanCapped: capped,
    ...(params.get('event') === 'gain'
      ? { event: { eventId: 'oshogatsu-2027' as const, gained: 2, points: 5, target: 10 } }
      : params.get('event') === 'unlock'
        ? {
            event: {
              eventId: 'oshogatsu-2027' as const,
              gained: 1,
              points: 10,
              target: 10,
              unlockedSet: 'oshogatsu' as const,
            },
          }
        : {}),
  }
  return (
    <Summary
      title={perfect ? t.summary.perfectTitle : t.summary.title}
      subtitle={perfect ? t.summary.perfectBody : t.summary.sessionProgress(2, 3)}
      outcome={outcome}
      learning={
        review
          ? undefined
          : {
              label: t.paw01.title,
              kind: repeat ? 'accuracy' : paw ? 'steps' : 'sessions',
              before: repeat ? (mode === 'unchanged' ? 100 : 90) : paw ? 0 : 1,
              done: repeat ? 100 : paw ? 1 : 2,
              total: repeat ? 100 : paw ? 6 : 3,
            }
      }
      perfect={perfect}
      combo={celebration ? (perfect ? 13 : accuracy >= 0.8 ? 8 : 3) : undefined}
      accuracy={perfect ? 1 : accuracy}
      activityDays={
        celebration ? Array.from({ length: 7 }, (_, i) => addDays(localDate(), -i)) : undefined
      }
      initialStep={
        params.get('step') === 'streak'
          ? 'streak'
          : params.get('step') === 'rewards'
            ? 'rewards'
            : undefined
      }
      stats={resultStats({
        xp: outcome.xpGained,
        accuracy: perfect ? 1 : accuracy,
        durationMs: 198000,
        questions: 13,
      })}
      items={newItemsText(outcome.newItems)}
      actions={<SummaryButton onClick={() => navigate('/belajar')} />}
    />
  )
}
