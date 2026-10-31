import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { HintText } from '@/components/exercises/HintText'
import exerciseStyles from '@/components/exercises/Exercises.module.css'
import type { PlayerAnswer, PlayerResult } from '@/components/player/LessonPlayer'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import playerStyles from '@/components/player/Player.module.css'
import { Button, Cat, ChoiceButton, Icon, Modal, type ChoiceState } from '@/components/ui'
import type { CatMood } from '@/domain/catGrowth'
import type { ChatTurn } from '@/domain/chat'
import { gradeClosest, type ReplyGrade } from '@/domain/chatTyping'
import type { MascotId } from '@/domain/mascot'
import { isWearable, type OutfitId } from '@/domain/outfit'
import { toKana } from '@/domain/romaji'
import type { SceneId } from '@/domain/scene'
import { shuffle } from '@/domain/shuffle'
import { useAppState } from '@/hooks/useAppState'
import { AidContext, FULL_AID } from '@/hooks/useReadingAid'
import { useSpeaking } from '@/hooks/useSpeaking'
import { useStats } from '@/hooks/useStats'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService, progressService } from '@/services'
import { kanaOf } from '@/services/local/contentService'
import { randomPraise, t } from '@/strings'
import { sceneUrl } from './scenes'
import styles from './Chat.module.css'

interface ChatPlayerProps {
  turns: ChatTurn[]
  partner: MascotId
  /** Saat obrolan dimulai, untuk lama sesi di ringkasan. */
  startedAt: number
  onExit: () => void
  onFinish: (result: PlayerResult) => void
}

type Phase = 'answering' | 'checked'
type Speaker = 'them' | 'me'

/** Lama kucingmu berjalan masuk ke tempat baru sebelum lawan bicara mulai bertanya. */
const ENTER_MS = 1400
/** Di tempat terbuka kucingmu melompat-lompat kecil; di dalam ruangan berjalan. */
const HOPPING: readonly SceneId[] = ['taman', 'jalan']

const wear = (outfit: OutfitId | undefined) => (isWearable(outfit) ? outfit : undefined)
/** Kolom ketik langsung difokuskan hanya di perangkat bermouse, supaya keyboard HP tidak menutupi layar. */
const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

/**
 * Obrolan dengan kucing lain: dia bertanya, kucingmu membalas. Kebanyakan giliran memilih balasan, sebagian
 * diketik sendiri lalu dikoreksi tanpa benar atau salah (Pas, Hampir benar, atau contoh cara bilangnya).
 */
export function ChatPlayer({ turns, partner, startedAt, onExit, onFinish }: ChatPlayerProps) {
  const { user } = useAppState()
  const { cat } = useStats()
  const inputId = useId()
  const autoAudio = user?.settings.autoAudio ?? true
  const [music, setMusic] = useState(user?.settings.music !== false)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [composing, setComposing] = useState(false)
  const [grade, setGrade] = useState<(ReplyGrade & { model: string }) | null>(null)
  const [phase, setPhase] = useState<Phase>('answering')
  const [speaker, setSpeaker] = useState<Speaker>('them')
  const [exitOpen, setExitOpen] = useState(false)
  const [praise, setPraise] = useState(randomPraise)
  const answers = useRef<PlayerAnswer[]>([])
  const input = useRef<HTMLInputElement>(null)
  const speaking = useSpeaking()
  const turn = turns[index]
  const typing = turn?.typed === true
  const choices = useMemo(() => (turn ? shuffle(turn.choices) : []), [turn])
  const name = t.mascots[partner].name
  const correct = phase === 'checked' && !typing && selected === turn?.answer
  // Setiap pindah tempat, kucingmu berjalan masuk dulu; lawan bicara melambai lalu baru bertanya.
  const [arrived, setArrived] = useState<string | null>(null)
  const freshScene = index === 0 || turns[index - 1]?.scene !== turn?.scene
  const entering = turn !== undefined && freshScene && arrived !== turn.id && !reducedMotion()

  useEffect(() => {
    if (!entering || !turn) return
    const timer = window.setTimeout(() => setArrived(turn.id), ENTER_MS)
    return () => window.clearTimeout(timer)
  }, [entering, turn])

  useEffect(() => {
    if (!turn || entering) return
    if (turn.typed && finePointer()) input.current?.focus({ preventScroll: true })
    if (!autoAudio) return
    audioService.play(turn.prompt.jp, { speaker: partner })
    return () => audioService.stop()
  }, [turn, autoAudio, entering, partner])

  const say = (who: Speaker, text: string) => {
    setSpeaker(who)
    audioService.play(text, { speaker: who === 'me' ? 'me' : partner })
  }

  const choose = useCallback(
    (choice: string) => {
      if (phase !== 'answering' || entering || typing) return
      setSelected(choice)
      if (autoAudio) {
        setSpeaker('me')
        audioService.play(choice, { speaker: 'me' })
      }
    },
    [phase, autoAudio, entering, typing],
  )

  const reply = typing ? toKana(typed, { final: true }).trim() : selected
  const canCheck = phase === 'answering' && !entering && Boolean(reply)

  const check = () => {
    if (!turn || !canCheck || !reply) return
    if (typing) {
      // Balasan yang diketik tidak dinilai dan tidak dibacakan; hanya dibandingkan dengan contohnya.
      const models = [turn.answer, ...(turn.accept ?? [])].map((text) => ({
        text,
        reading: kanaOf(text),
      }))
      const result = gradeClosest(reply, models)
      setGrade(result)
      if (result.level === 'exact') audioService.cue('correct')
    } else {
      const right = reply === turn.answer
      answers.current.push({ questionId: turn.id, itemIds: turn.items, correct: right })
      audioService.cue(right ? 'correct' : 'wrong')
    }
    setPhase('checked')
  }

  const next = () => {
    if (phase !== 'checked') return
    if (index + 1 >= turns.length) {
      const right = answers.current.filter((answer) => answer.correct).length
      const accuracy = right / Math.max(1, answers.current.length)
      onFinish({
        accuracy,
        perfect: accuracy === 1,
        answers: answers.current,
        durationMs: Date.now() - startedAt,
      })
      return
    }
    setIndex((value) => value + 1)
    setSpeaker('them')
    setSelected(null)
    setTyped('')
    setGrade(null)
    setPhase('answering')
    setPraise(randomPraise())
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (exitOpen) return
      const target = event.target as HTMLElement | null
      if (event.key === 'Enter' && !composing && !target?.closest('button, a')) {
        if (phase === 'answering') check()
        else next()
        return
      }
      if (target instanceof HTMLInputElement) return
      const choice = choices[Number(event.key) - 1]
      if (choice !== undefined) choose(choice)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const toggleMusic = () => {
    const on = !music
    setMusic(on)
    void progressService.updateSettings({ music: on }).then(() => {
      if (on) audioService.startMusic()
      else audioService.stopMusic()
    })
  }

  if (!turn) return null

  // Giliran ketik tidak punya salah: balasan yang meleset tetap disambut, kucingnya tidak sedih.
  const fine = typing ? grade?.level !== 'far' : correct
  const moodOf = (who: Speaker): CatMood => {
    if (phase !== 'checked') return 'idle'
    if (typing) return grade?.level === 'exact' ? (who === 'me' ? 'cheer' : 'happy') : 'happy'
    return correct ? (who === 'me' ? 'cheer' : 'happy') : 'sad'
  }
  const stateOf = (choice: string): ChoiceState => {
    if (phase === 'answering') return choice === selected ? 'selected' : 'idle'
    if (choice === turn.answer) return 'correct'
    if (choice === selected) return 'wrong'
    return 'disabled'
  }
  const shown = phase === 'checked' && typing ? reply : selected

  const feedbackTitle = () => {
    if (!typing) return correct ? praise : t.feedback.wrong
    if (grade?.level === 'exact') return t.chat.exact
    return grade?.level === 'almost' ? t.chat.almost : t.chat.model
  }

  const feedbackDetail = () => {
    if (!typing) {
      if (correct) return undefined
      return (
        <>
          <span>{t.feedback.correctAnswer}</span>
          <div className={playerStyles.fbAnswer}>
            <HintText text={turn.answer} hints={false} />
          </div>
        </>
      )
    }
    if (!grade || grade.level === 'exact') return undefined
    return (
      <>
        <div>
          {t.chat.yours}{' '}
          <span lang="ja" className={styles.typedMarks}>
            {grade.marks.map((mark, position) => (
              <span key={position} className={mark.ok ? undefined : styles.miss}>
                {mark.char}
              </span>
            ))}
          </span>
        </div>
        <div>{t.chat.example}</div>
        <div className={styles.example}>
          <HintText text={grade.model} hints={false} />
        </div>
      </>
    )
  }

  return (
    <AidContext value={FULL_AID}>
      <div className={styles.screen}>
        <section className={styles.stage} aria-label={t.chat.title(name)}>
          <img key={turn.scene} className={styles.scene} src={sceneUrl(turn.scene)} alt="" />
          <div className={styles.topBar}>
            <button
              type="button"
              className={styles.round}
              aria-label={t.chat.close}
              onClick={() => setExitOpen(true)}
            >
              <Icon name="close" size={22} strokeWidth={2.6} />
            </button>
            <ol className={styles.dots} aria-label={t.chat.turn(index + 1, turns.length)}>
              {turns.map((item, position) => (
                <li
                  key={item.id}
                  data-state={position < index ? 'done' : position === index ? 'now' : 'next'}
                />
              ))}
            </ol>
            <button
              type="button"
              className={styles.round}
              aria-pressed={music}
              aria-label={music ? t.chat.musicOff : t.chat.musicOn}
              onClick={toggleMusic}
            >
              <Icon name={music ? 'music' : 'musicOff'} size={20} strokeWidth={2.2} />
            </button>
          </div>

          {/* Utas tetap mengambil tempat selama kucingmu masuk, supaya ukuran kucing tidak berubah. */}
          <div className={styles.thread} data-waiting={entering || undefined}>
            <div key={`${turn.id}-${entering}`} className={styles.bubbleThem}>
              <button
                type="button"
                className={exerciseStyles.say}
                aria-label={t.common.listen}
                title={t.common.listen}
                onClick={() => say('them', turn.prompt.jp)}
              >
                <Icon name="volume" />
              </button>
              <HintText text={turn.prompt.jp} className={styles.line} />
            </div>
            <div
              key={`${turn.id}-me`}
              className={cx(
                styles.bubbleMe,
                !shown && styles.bubbleEmpty,
                phase === 'checked' &&
                  (typing
                    ? grade?.level === 'exact' && styles.bubbleRight
                    : correct
                      ? styles.bubbleRight
                      : styles.bubbleWrong),
              )}
              aria-hidden={!shown || undefined}
            >
              {shown ? (
                <HintText text={shown} hints={false} className={styles.line} />
              ) : (
                <span className={styles.line}>…</span>
              )}
            </div>
          </div>

          <div className={styles.cats}>
            <span className={styles.cat} data-side="them">
              {turn.outfits?.them === 'koper' && (
                <img className={styles.suitcase} src={sceneUrl('koper')} alt="" />
              )}
              <span className={styles.figure}>
                <Cat
                  mascot={partner}
                  stage="remaja"
                  outfit={wear(turn.outfits?.them)}
                  mood={entering ? 'cheer' : moodOf('them')}
                  talking={speaking && speaker === 'them' && phase === 'answering'}
                  size="var(--cat-fit)"
                  label=""
                />
              </span>
              <span className={styles.nameplate}>{name}</span>
            </span>
            <span
              className={styles.cat}
              data-side="me"
              data-enter={entering ? (HOPPING.includes(turn.scene) ? 'hop' : 'walk') : undefined}
            >
              {turn.outfits?.me === 'koper' && (
                <img className={styles.suitcase} src={sceneUrl('koper')} alt="" />
              )}
              <span className={styles.figure}>
                <Cat
                  stage={cat.stage}
                  outfit={wear(turn.outfits?.me)}
                  mood={moodOf('me')}
                  talking={speaking && speaker === 'me' && phase === 'answering'}
                  size="var(--cat-fit)"
                  label=""
                />
              </span>
            </span>
          </div>
        </section>

        <div className={styles.panel}>
          {turn.prompt.id && (
            <p key={turn.id} className={styles.situation}>
              <span className={styles.situationLabel}>
                <Icon name="info" size={16} strokeWidth={2.6} />
                {t.chat.situation}
              </span>
              {turn.prompt.id}
            </p>
          )}
          {typing ? (
            <div className={exerciseStyles.typeField}>
              <label htmlFor={inputId} className={exerciseStyles.typeLabel}>
                {t.chat.typeLabel}
              </label>
              <input
                ref={input}
                id={inputId}
                className={exerciseStyles.typeInput}
                lang="ja"
                value={typed}
                placeholder={t.chat.typePlaceholder}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                disabled={entering}
                readOnly={phase === 'checked'}
                onCompositionStart={() => setComposing(true)}
                onCompositionEnd={(event) => {
                  setComposing(false)
                  setTyped(toKana(event.currentTarget.value))
                }}
                onChange={(event) =>
                  setTyped(composing ? event.target.value : toKana(event.target.value))
                }
              />
              <span className={exerciseStyles.muted}>{t.chat.typeHint}</span>
            </div>
          ) : (
            <div className={styles.choices} role="group" aria-label={t.chat.pick}>
              {choices.map((choice, position) => (
                <ChoiceButton
                  key={choice}
                  align="center"
                  lang="ja"
                  shortcut={position + 1}
                  state={stateOf(choice)}
                  disabled={entering}
                  className={styles.choice}
                  onClick={() => choose(choice)}
                >
                  <HintText text={choice} hints={false} />
                </ChoiceButton>
              ))}
            </div>
          )}
        </div>

        {/* Bar bawah tetap di tempatnya di bawah lembar umpan balik, supaya latar tidak ikut memanjang. */}
        <div className={styles.foot} inert={phase === 'checked'}>
          <Button block disabled={!canCheck} onClick={check}>
            {typing ? t.chat.send : t.common.check}
          </Button>
        </div>
        {phase === 'checked' && (
          <FeedbackPanel
            correct={fine}
            note={typing && grade?.level !== 'exact'}
            title={feedbackTitle()}
            detail={feedbackDetail()}
            stage={cat.stage}
            peek={false}
            onContinue={next}
          />
        )}

        <Modal
          open={exitOpen}
          onClose={() => setExitOpen(false)}
          showClose={false}
          role="alertdialog"
          title={t.chat.exitTitle}
          illustration={<Cat mascot={partner} stage="remaja" mood="sad" size={120} label="" />}
          actions={
            <>
              <Button block onClick={() => setExitOpen(false)}>
                {t.chat.exitStay}
              </Button>
              <Button block variant="ghost" onClick={onExit}>
                {t.chat.exitLeave}
              </Button>
            </>
          }
        >
          <p>{t.chat.exitBody}</p>
        </Modal>
      </div>
    </AidContext>
  )
}
