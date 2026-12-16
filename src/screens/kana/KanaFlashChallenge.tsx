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
import { useAdmin, useLearnedView } from '@/hooks/useAdmin'
import { cx } from '@/lib/cx'
import { audioService, progressService } from '@/services'
import { itemsById, kanaTable, kanaTexts } from '@/services/local/contentService'
import type { FlashOutcome } from '@/services/types'
import { t } from '@/strings'
import { HabitScreen } from '../lesson/Summary'
import { FlashResult } from '../review/FlashResult'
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
  const { user, progress, srs } = useLearnedView()
  const admin = useAdmin()
  const parsed = scriptOf(script)
  const autoAudio = user?.settings.autoAudio ?? true
  const [run, setRun] = useState<Run | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [picked, setPicked] = useState<string | null>(null)
  const [bonus, setBonus] = useState(0)
  const [outcome, setOutcome] = useState<FlashOutcome | null>(null)
  const [streakShown, setStreakShown] = useState(false)
  const finishing = useRef(false)
  const revealTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      window.clearTimeout(revealTimer.current)
      audioService.stop()
    }
  }, [])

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

  const deck = run?.deck
  const index = run?.index ?? 0

  useEffect(() => {
    if (!playing || !deck || deck.length === 0) return
    const slice = Array.from(
      { length: Math.min(6, deck.length) },
      (_, offset) => deck[(index + offset) % deck.length]!,
    )
    const entries = slice.flatMap((entry) => {
      if (entry.type === 'L02') {
        const text = entry.audioText
        return [
          parsed !== 'kanji' && kanaTexts.has(text) ? { text, speaker: 'kana' as const } : text,
        ]
      }
      if (entry.type === 'L03') {
        const text = entry.prompt.audioText ?? entry.prompt.jp
        return text ? [text] : []
      }
      return []
    })
    if (entries.length > 0) audioService.preload(entries)
  }, [playing, deck, index, parsed])

  useEffect(() => {
    if (!run || outcome || left > 0 || finishing.current) return
    finishing.current = true
    window.clearTimeout(revealTimer.current)
    audioService.stop()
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

  const back = () => {
    window.clearTimeout(revealTimer.current)
    audioService.stop()
    navigate('/kana', { replace: true, state: { script: parsed } })
  }

  const start = () => {
    const deck =
      parsed === 'kanji'
        ? buildKanjiFlashDeck(itemsById, srs.items)
        : buildKanaFlashDeck(kanaTable, parsed, srs.items, itemsById, audioService.hasLetter)
    window.clearTimeout(revealTimer.current)
    audioService.stop()
    finishing.current = false
    setOutcome(null)
    setStreakShown(false)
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
    window.clearTimeout(revealTimer.current)
    audioService.stop()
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
    revealTimer.current = window.setTimeout(() => {
      if (finishing.current) return
      setPicked(null)
      setRun((current) => (current ? { ...current, index: current.index + 1 } : current))
    }, REVEAL_MS)
  }

  if (outcome && run) {
    const exit = (
      <>
        <Button block onClick={start} autoFocus>
          {t.review.flash.again}
        </Button>
        <Button block variant="ghost" onClick={back}>
          {t.review.flash.back}
        </Button>
      </>
    )
    if (streakShown) return <HabitScreen stack outcome={outcome} actions={exit} />
    return (
      <FlashResult
        score={run.score}
        outcome={outcome}
        actions={
          outcome.streak.increased ? (
            <Button block onClick={() => setStreakShown(true)} autoFocus>
              {t.common.continue}
            </Button>
          ) : (
            exit
          )
        }
      />
    )
  }

  if (!run || !question) {
    const name = t.kana.tabs[parsed]
    return (
      <div className={cx(player.screen, styles.introScreen)}>
        <div className={styles.intro}>
          <section className={styles.introCard} aria-labelledby="kana-flash-intro-title">
            <div className={styles.introMascot}>
              <Cat mascot="ace" mood="walk" expression="fired" size={104} label="" />
              <span className={styles.boltBadge} aria-hidden="true">
                <Icon name="bolt" size={18} />
              </span>
            </div>
            <h1 id="kana-flash-intro-title" className={styles.title}>
              {t.kana.flashLabel(name)}
            </h1>
            <div className={styles.introChips}>
              <span className={styles.introChip}>
                <Icon name="clock" size={14} />
                {t.review.flash.seconds(FLASH_SECONDS)}
              </span>
              <span className={styles.introChip}>
                <Icon name="bolt" size={14} />
                {t.review.flash.comboChip(FLASH_BONUS_SECONDS)}
              </span>
              {best > 0 && (
                <span className={cx(styles.introChip, styles.introChipGold)}>
                  <Icon name="trophy" size={14} />
                  {t.review.flash.bestChip(best)}
                </span>
              )}
            </div>
          </section>
        </div>
        <div className={cx(player.dock, styles.introDock)}>
          <div className={cx(player.foot, styles.introFoot)}>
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
          muteChoiceAudio
          autoAudio={
            (question.type === 'L02' || question.type === 'L03') && autoAudio && playing && left > 0
          }
        />
      </div>
    </div>
  )
}
