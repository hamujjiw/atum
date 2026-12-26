import { markPractice } from '@/hooks/usePracticeMarks'
import { useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import { LessonPlayer, type PlayerResult } from '@/components/player/LessonPlayer'
import { planKanaSession } from '@/domain/kanaSession'
import { kanaPassed, marksLessonDone } from '@/domain/kanaGate'
import {
  kanjiOrder,
  kanjiSessionDictionary,
  planKanjiConfusableSession,
  planKanjiSession,
} from '@/domain/kanjiSession'
import {
  availableKanji,
  kanjiOpener,
  kanjiPawCity,
  kanjiPawId,
  visibleCitySigns,
} from '@/domain/kanjiAvailability'
import { usePaidLock } from '@/hooks/useAccess'
import { useCourseView } from '@/hooks/useCourseView'
import { useAdmin, useLearnedView } from '@/hooks/useAdmin'
import { aidOn } from '@/hooks/useReadingAid'
import { audioService, localeService, progressService } from '@/services'
import {
  citySigns,
  course,
  itemsById,
  kanaItemsById,
  kanaTable,
} from '@/services/local/contentService'
import type { Outcome } from '@/services/types'
import { t } from '@/strings'
import { newItemsText, resultStats } from '../lesson/format'
import { Summary, SummaryButton } from '../lesson/Summary'
import { LoginPrompt } from '../login/LoginPrompt'
import { scriptOf } from './script'

type Mode = 'learn' | 'practice' | 'confusable'

export function KanaSession({ mode }: { mode: Mode }) {
  const { script } = useParams()
  return <KanaSessionInner key={`${mode}:${script ?? ''}`} mode={mode} script={script} />
}

function KanaSessionInner({ mode, script }: { mode: Mode; script?: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { auth, srs, progress, user } = useLearnedView()
  const view = useCourseView()
  const kanaScript = scriptOf(script)
  const admin = useAdmin()
  const { canBrowse } = usePaidLock()
  const [params] = useSearchParams()
  const paw = params.get('paw')
  const city = params.get('kota')
  const bare = params.get('bantuan') === '0'
  const [only] = useState(() =>
    paw || city
      ? new Set(
          kanjiOrder(itemsById)
            .filter((item) =>
              paw
                ? kanjiPawId(item) === paw
                : item.paw !== undefined && kanjiPawCity(item.paw) === city,
            )
            .map((item) => item.id),
        )
      : undefined,
  )
  const [plan] = useState(() => {
    if (kanaScript === 'kanji') {
      if (mode === 'confusable') return planKanjiConfusableSession(srs.items, itemsById, admin)
      const available = availableKanji(
        kanjiOrder(itemsById),
        course,
        progress,
        [view.currentUnitId, view.currentLessonId],
        admin,
        kanjiOpener(srs.items, canBrowse),
      )
      return planKanjiSession(
        mode === 'learn' ? 'learn' : 'practice',
        srs.items,
        itemsById,
        visibleCitySigns(citySigns, itemsById, admin),
        srs.kanji,
        available,
        admin,
        only,
        bare,
      )
    }
    return kanaScript
      ? planKanaSession(
          mode,
          kanaTable,
          kanaScript,
          srs.items,
          kanaItemsById,
          audioService.hasLetter,
          !kanaPassed(progress.kana) && !marksLessonDone(progress.kana),
          localeService.locale,
        )
      : null
  })
  const playerItems = useMemo(
    () => (kanaScript === 'kanji' ? kanjiSessionDictionary(itemsById) : kanaItemsById),
    [kanaScript],
  )
  const [introduced] = useState(
    () =>
      new Set([...(only ?? [])].flatMap((id) => [id, `kanjicarrier:${id.replace('kanji:', '')}`])),
  )
  const [done, setDone] = useState<{ outcome: Outcome; result: PlayerResult } | null>(null)
  const [showLogin, setShowLogin] = useState(false)

  const back = () => navigate('/kana', { replace: true, state: { script: kanaScript } })

  if (kanaScript === 'kanji' && !admin && !kanaPassed(progress.kana))
    return <Navigate to="/kana" replace state={{ kanaLocked: true }} />

  if (!kanaScript || !plan || plan.questions.length === 0) {
    return <Navigate to="/kana" replace state={{ script: kanaScript }} />
  }

  const finish = async (result: PlayerResult) => {
    const outcome = await progressService.completeKanaSession({
      script: kanaScript,
      newItemIds: plan.freshIds,
      answers: result.answers.map((answer) => ({
        // Kata pembawa di belajar ulang bukan butir hafalan; tanpa ini sesinya terhitung materi baru di balapan.
        itemIds: paw
          ? answer.itemIds.filter((id) => !id.startsWith('kanjicarrier:'))
          : answer.itemIds,
        correct: answer.correct,
        production: plan.questions.some(
          (question) =>
            question.id === answer.questionId && question.type === 'L08' && !question.guided,
        ),
      })),
      perfect: result.perfect,
    })
    if (paw) markPractice('kanji', [paw])
    setDone({ outcome, result })
  }

  if (!done) {
    const name = t.kana.tabs[kanaScript]
    return (
      <LessonPlayer
        kanaStage={kanaScript !== 'kanji'}
        centerExercises
        questions={plan.questions}
        items={playerItems}
        introduced={paw ? introduced : undefined}
        relearn={paw !== null}
        romajiMode={kanaScript !== 'kanji' && aidOn(user?.settings.romaji) ? 'always' : 'never'}
        mode={mode === 'learn' ? 'learn' : 'review'}
        label={
          paw
            ? t.kana.relearn
            : mode === 'learn'
              ? t.kana.learnLabel(name)
              : mode === 'confusable'
                ? kanaScript === 'kanji'
                  ? t.kana.kanjiConfusableTitle
                  : t.kana.confusableLabel(name)
                : t.kana.practiceLabel(name)
        }
        onExit={back}
        onFinish={finish}
      />
    )
  }

  const { outcome, result } = done
  const guestBlocked = !admin && auth.status === 'guest' && progress.guestLessonUsed
  return (
    <>
      <Summary
        title={
          result.perfect
            ? t.summary.perfectTitle
            : mode === 'learn' && !paw
              ? kanaScript === 'kanji'
                ? t.kana.learnKanjiDone
                : t.kana.learnDone
              : t.kana.practiceDone
        }
        outcome={outcome}
        perfect={result.perfect}
        stats={resultStats({
          xp: outcome.xpGained,
          accuracy: result.accuracy,
          durationMs: result.durationMs,
          questions: plan.questions.length,
        })}
        items={
          mode === 'learn' && !paw
            ? newItemsText(outcome.newItems)
            : t.kana.practiceCount(plan.questions.length)
        }
        actions={<SummaryButton onClick={() => (guestBlocked ? setShowLogin(true) : back())} />}
      />
      <LoginPrompt
        open={showLogin}
        required
        returnTo={`${location.pathname}${location.search}`}
        onClose={back}
        onLinked={back}
      />
    </>
  )
}
