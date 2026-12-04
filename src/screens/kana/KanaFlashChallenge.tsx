import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { ChoiceExercise } from '@/components/exercises/ChoiceExercise'
import player from '@/components/player/Player.module.css'
import { Button, Cat, Icon, IconButton, ProgressBar } from '@/components/ui'
import type { ChoiceQuestion } from '@/domain/content'
import { FLASH_BONUS_SECONDS, FLASH_SECONDS, flashBonus } from '@/domain/flash'
import { buildKanaFlashDeck, kanaFlashAvailable, kanaFlashKey } from '@/domain/kanaSession'
import { kanaPassed } from '@/domain/kanaGate'
import { buildKanjiFlashDeck, KANJI_FLASH_KEY, kanjiFlashAvailable } from '@/domain/kanjiSession'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { audioService, progressService } from '@/services'
import { itemsById, kanaTable } from '@/services/local/contentService'
import type { FlashOutcome } from '@/services/types'
import { t } from '@/strings'
import styles from '../review/Flash.module.css'
import { scriptOf } from './script'

/** Jeda singkat memperlihatkan benar atau salah sebelum soal berikutnya. */
const REVEAL_MS = 320

interface Run {
  deck: ChoiceQuestion[]
  index: number
  score: number
  combo: number
  endAt: number
  answers: { itemId: string; correct: boolean }[]
}

/** Tebak cepat 1 menit untuk Hiragana, Katakana, atau Kanji: 60 detik dengan bonus kombo flash.ts. */
export function KanaFlashChallenge() {
  const navigate = useNavigate()
  const { script } = useParams()
  const { user, progress, srs } = useAppState()
  const admin = useAdmin()
  const parsed = scriptOf(script)
  const autoAudio = user?.settings.autoAudio ?? true
  const [run, setRun] = useState<Run | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [picked, setPicked] = useState<string | null>(null)
  const [bonus, setBonus] = useState(0)
  const [outcome, setOutcome] = useState<FlashOutcome | null>(null)
  const finishing = useRef(false)

  const flashKey =
    parsed === 'kanji' ? KANJI_FLASH_KEY : parsed ? kanaFlashKey(parsed) : 'kilat-hira'
  const best = progress.lessons[flashKey]?.bestAccuracy ?? 0
  const playing = run !== null && outcome === null
  const left = run ? Math.max(0, run.endAt - now) : FLASH_SECONDS * 1000

  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(timer)
  }, [playing])

  useEffect(() => {
    if (!run || outcome || left > 0 || finishing.current) return
    finishing.current = true
    audioService.cue('done')
    void progressService
      .completeFlash({ answers: run.answers, score: run.score, key: flashKey })
      .then((next) => setOutcome(next))
  }, [run, outcome, left, flashKey])

  if (parsed === 'kanji' && !admin && !kanaPassed(progress.kana)) {
    return <Navigate to="/kana" replace state={{ kanaLocked: true }} />
  }

  const ready =
    parsed === 'kanji'
      ? kanjiFlashAvailable(itemsById, srs.items)
      : parsed !== null && kanaFlashAvailable(kanaTable, parsed, srs.items)

  if (!parsed || !ready) {
    return <Navigate to="/kana" replace state={{ script: parsed }} />
  }

  const back = () => navigate('/kana', { replace: true, state: { script: parsed } })

  const start = () => {
    const deck =
      parsed === 'kanji'
        ? buildKanjiFlashDeck(itemsById, srs.items)
        : buildKanaFlashDeck(kanaTable, parsed, srs.items, itemsById, audioService.hasLetter)
    finishing.current = false
    setOutcome(null)
    setPicked(null)
    setNow(Date.now())
    setRun({
      deck,
      index: 0,
      score: 0,
      combo: 0,
      endAt: Date.now() + FLASH_SECONDS * 1000,
      answers: [],
    })
  }

  const question = run ? run.deck[run.index % run.deck.length] : undefined

  const answer = (choice: string) => {
    if (!run || !question || picked !== null || left <= 0) return
    const correct = choice === question.answer
    const combo = correct ? run.combo + 1 : 0
    const extra = correct ? flashBonus(combo) : 0
    audioService.cue(correct ? 'correct' : 'wrong')
    setPicked(choice)
    if (extra) setBonus((count) => count + 1)
    setRun({
      ...run,
      score: run.score + (correct ? 1 : 0),
      combo,
      endAt: run.endAt + extra * 1000,
      answers: [...run.answers, ...question.items.map((itemId) => ({ itemId, correct }))],
    })
    window.setTimeout(() => {
      setPicked(null)
      setRun((current) => (current ? { ...current, index: current.index + 1 } : current))
    }, REVEAL_MS)
  }

  if (outcome && run) {
    return (
      <div className={cx(player.screen, styles.result)}>
        <div className={styles.resultBody}>
          <Cat mood={outcome.record ? 'cheer' : 'happy'} size={132} label="" />
          <span className={styles.kicker}>
            {outcome.record ? t.review.flash.recordTitle : t.review.flash.doneTitle}
          </span>
          <span className={styles.bigScore}>{run.score}</span>
          <span className={styles.muted}>{t.review.flash.result(run.score)}</span>
          <span className={styles.muted}>
            {outcome.record && outcome.previousBest > 0
              ? t.review.flash.previous(outcome.previousBest)
              : t.review.flash.best(Math.max(outcome.previousBest, run.score))}
            {' · '}+{outcome.xpGained} XP
          </span>
        </div>
        <div className={player.foot}>
          <Button block onClick={start} autoFocus>
            {t.review.flash.again}
          </Button>
          <Button block variant="ghost" onClick={back}>
            {t.review.flash.back}
          </Button>
        </div>
      </div>
    )
  }

  if (!run || !question) {
    const name = t.kana.tabs[parsed]
    return (
      <div className={cx(player.screen, styles.introScreen)}>
        <div className={styles.intro}>
          <span className={styles.introIcon}>
            <Icon name="bolt" size={40} />
          </span>
          <h1 className={styles.title}>{t.kana.flashLabel(name)}</h1>
          <p className={styles.muted}>
            {best > 0
              ? t.kana.flashBest(best)
              : parsed === 'kanji'
                ? t.kana.kanjiFlashBody
                : t.kana.flashBody}
          </p>
        </div>
        <div className={player.dock}>
          <div className={player.foot}>
            <Button block onClick={start}>
              {t.review.flash.start}
            </Button>
            <Button block variant="ghost" onClick={back}>
              {t.common.back}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  const seconds = Math.ceil(left / 1000)
  return (
    <div className={cx(player.screen, player.centerExercises, styles.activeScreen)}>
      <div className={player.top}>
        <IconButton icon="close" label={t.common.close} onClick={back} />
        <div className={styles.timer}>
          <ProgressBar
            value={Math.min(1, left / (FLASH_SECONDS * 1000))}
            label={t.review.flash.timeLabel}
            tone={run.combo >= 5 ? 'gold' : 'primary'}
          />
          {bonus > 0 && (
            <span key={bonus} className={styles.bonus} role="status">
              {t.review.flash.bonus(FLASH_BONUS_SECONDS)}
            </span>
          )}
        </div>
        <span
          className={cx(styles.clock, seconds <= 10 && styles.clockLow)}
          aria-label={`${t.review.flash.timeLabel}: ${t.review.flash.seconds(seconds)}`}
        >
          {seconds}
        </span>
      </div>
      <div className={styles.scoreRow}>
        <span>
          {t.review.flash.score} <b className={styles.score}>{run.score}</b>
        </span>
        {run.combo >= 2 && <span className={styles.combo}>{t.lesson.comboLabel(run.combo)}</span>}
      </div>
      <div key={run.index} className={cx(player.body, styles.fast)}>
        <ChoiceExercise
          question={question}
          checked={picked !== null}
          selected={picked}
          onSelect={answer}
          autoAudio={question.type === 'L02' && autoAudio}
        />
      </div>
    </div>
  )
}
