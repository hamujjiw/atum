import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { HintText } from '@/components/exercises/HintText'
import { useChoiceSizes } from '@/hooks/useLayoutScale'
import { ListenButton } from '@/components/exercises/ListenButton'
import type { PlayerAnswer, PlayerResult } from '@/components/player/LessonPlayer'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import { Button, Cat, ChoiceButton, Icon, Modal, type ChoiceState } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import type { CatMood } from '@/domain/mascot'
import type { ChatTurn } from '@/domain/chat'
import { gradeClosest, type ReplyGrade } from '@/domain/chatTyping'
import { hasKanji } from '@/domain/hints'
import type { MascotId } from '@/domain/mascot'
import { isWearable, type OutfitId } from '@/domain/outfit'
import { toKana } from '@/domain/romaji'
import type { SceneId } from '@/domain/scene'
import { shuffle } from '@/domain/shuffle'
import { useAppState } from '@/hooks/useAppState'
import { useMixedKanaInput } from '@/hooks/useKanaInput'
import { AidContext, EXERCISE_AID } from '@/hooks/useReadingAid'
import { useSpeaking } from '@/hooks/useSpeaking'
import { cx } from '@/lib/cx'
import { reducedMotion } from '@/lib/motion'
import { audioService, progressService } from '@/services'
import { kanaOf } from '@/services/local/contentService'
import { randomPraise, t } from '@/strings'
import { ChatBubble, ChatSituation, ChatStage, ChatTypingField } from './ChatPresentation'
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
  const autoAudio = user?.settings.autoAudio ?? true
  const [music, setMusic] = useState(user?.settings.music !== false)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [grade, setGrade] = useState<(ReplyGrade & { model: string }) | null>(null)
  const [phase, setPhase] = useState<Phase>('answering')
  const [speaker, setSpeaker] = useState<Speaker>('them')
  const [exitOpen, setExitOpen] = useState(false)
  const [praise, setPraise] = useState(randomPraise)
  const answers = useRef<PlayerAnswer[]>([])
  const finished = useRef(false)
  const input = useRef<HTMLInputElement>(null)
  const speaking = useSpeaking()
  const turn = turns[index]
  const kana = useMixedKanaInput(typed, setTyped, { resetKey: turn?.id })
  const typing = turn?.typed === true
  const choices = useMemo(() => (turn ? shuffle(turn.choices) : []), [turn])
  const choiceSizeOf = useChoiceSizes('list', turn?.typed ? [] : choices)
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
    if (autoAudio) audioService.play(turn.prompt.jp, { speaker: partner })
    return () => audioService.stop()
  }, [turn, autoAudio, entering, partner])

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

  const reply = typing
    ? toKana(typed, { final: true, katakana: kana.katakana, preserveKana: true }).trim()
    : selected
  const canCheck = phase === 'answering' && !entering && Boolean(reply)

  const check = () => {
    if (!turn || !canCheck || !reply) return
    if (typing) {
      // Balasan yang diketik tidak dinilai dan tidak dibacakan; hanya dibandingkan dengan contohnya.
      const models = [turn.answer, ...(turn.accept ?? [])].map((text) => ({
        text,
        reading: kanaOf(text),
      }))
      const result = gradeClosest(hasKanji(reply) ? kanaOf(reply) : reply, models)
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
      if (finished.current) return
      finished.current = true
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

  const wrongGuard = useRef(false)
  const wrongChecked = phase === 'checked' && !typing && selected !== turn?.answer
  useLayoutEffect(() => {
    if (!wrongChecked) {
      wrongGuard.current = false
      return
    }
    wrongGuard.current = true
    const timer = window.setTimeout(() => {
      wrongGuard.current = false
    }, 400)
    return () => window.clearTimeout(timer)
  }, [wrongChecked])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (exitOpen || event.isComposing || event.keyCode === 229 || event.defaultPrevented) return
      if (document.querySelector('dialog[open]')) return
      const target = event.target as HTMLElement | null
      if (
        event.key === 'Enter' &&
        !target?.isContentEditable &&
        !target?.closest('button, a, textarea, select, dialog, [role="dialog"]')
      ) {
        if (event.repeat) return
        event.preventDefault()
        if (phase === 'answering') check()
        else if (!wrongGuard.current) next()
        return
      }
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      if (!/^[1-9]$/.test(event.key)) return
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable ||
        target?.closest('dialog, [role="dialog"]')
      ) {
        return
      }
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
    if (!typing) return undefined
    if (!grade || grade.level === 'exact') return undefined
    return (
      <>
        <div>
          {t.chat.yours}{' '}
          <span lang="ja" className={styles.typedMarks}>
            {grade.marks.map((mark, position) => (
              <span key={position} className={mark.ok ? undefined : styles.miss}>
                <KanjiRuby text={mark.char} />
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
    <AidContext value={EXERCISE_AID}>
      <div className={styles.screen}>
        <ChatStage
          scene={turn.scene}
          label={t.chat.title(name)}
          controls={
            <>
              <button
                type="button"
                className={styles.round}
                aria-label={t.chat.close}
                data-native-back={import.meta.env.MODE === 'mobile' ? 'exit' : undefined}
                onClick={() => setExitOpen(true)}
              >
                <Icon name="close" size={22} strokeWidth={2.6} />
              </button>
              <span className={styles.orderTitle}>
                {name}{' '}
                <span
                  className={styles.turnCount}
                  aria-label={t.chat.turn(index + 1, turns.length)}
                >
                  {index + 1}/{turns.length}
                </span>
              </span>
              <button
                type="button"
                className={styles.round}
                aria-pressed={music}
                aria-label={music ? t.chat.musicOff : t.chat.musicOn}
                onClick={toggleMusic}
              >
                <Icon name={music ? 'music' : 'musicOff'} size={20} strokeWidth={2.2} />
              </button>
            </>
          }
        >
          {/* Utas tetap mengambil tempat selama kucingmu masuk, supaya ukuran kucing tidak berubah. */}
          <div className={styles.thread} data-waiting={entering || undefined}>
            <ChatBubble side="them" key={`${turn.id}-${entering}`}>
              <ListenButton
                text={turn.prompt.jp}
                options={{ speaker: partner }}
                onPlay={() => {
                  setSpeaker('them')
                  audioService.play(turn.prompt.jp, { speaker: partner })
                }}
              />
              <HintText text={turn.prompt.jp} className={styles.line} />
            </ChatBubble>
            {shown && phase === 'checked' && (
              <ChatBubble
                side="me"
                key={`${turn.id}-me`}
                className={cx(
                  typing
                    ? grade?.level === 'exact' && styles.bubbleRight
                    : correct
                      ? styles.bubbleRight
                      : styles.bubbleWrong,
                )}
              >
                <HintText text={shown} hints={false} className={styles.line} />
              </ChatBubble>
            )}
          </div>

          <div className={styles.cats}>
            <span className={styles.cat} data-side="them">
              {turn.outfits?.them === 'koper' && (
                <img className={styles.suitcase} src={sceneUrl('koper')} alt="" />
              )}
              <span className={styles.figure}>
                <Cat
                  mascot={partner}
                  outfit={wear(turn.outfits?.them)}
                  mood={entering ? 'cheer' : moodOf('them')}
                  facing="right"
                  talking={speaking && speaker === 'them'}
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
                  outfit={wear(turn.outfits?.me)}
                  mood={moodOf('me')}
                  facing="left"
                  talking={speaking && speaker === 'me' && phase === 'answering'}
                  size="var(--cat-fit)"
                  label=""
                />
              </span>
            </span>
          </div>
        </ChatStage>

        {/* Panel pilihan/ketik tetap terpasang saat diperiksa supaya panggung tidak loncat dan highlight jawaban terlihat. */}
        <div className={styles.panel}>
          {turn.prompt.id && <ChatSituation key={turn.id}>{turn.prompt.id}</ChatSituation>}
          {typing ? (
            <ChatTypingField
              label={t.chat.typeLabel}
              hint={t.chat.typeHint}
              ref={input}
              value={typed}
              placeholder={t.chat.typePlaceholder}
              disabled={entering || phase === 'checked'}
              scriptMode={kana.mode}
              onScriptModeChange={kana.setMode}
              preview={entering || phase === 'checked' ? null : kana.preview}
              {...kana.inputProps}
            />
          ) : (
            <div className={styles.choices} role="group" aria-label={t.chat.pick}>
              {choices.map((choice, position) => (
                <ChoiceButton
                  key={choice}
                  align="center"
                  lang="ja"
                  shortcut={position + 1}
                  state={stateOf(choice)}
                  disabled={entering || phase === 'checked'}
                  className={styles.choice}
                  onClick={() => choose(choice)}
                >
                  <HintText text={choice} hints={false} size={choiceSizeOf(choice)} />
                </ChoiceButton>
              ))}
            </div>
          )}
        </div>

        {/* Bar bawah tetap memakan tempat di bawah lembar umpan balik, jadi tata letak terkunci seperti di layar soal. */}
        <div className={styles.dock}>
          {phase === 'checked' && (
            <FeedbackPanel
              compact={!typing}
              correct={fine}
              note={typing && grade?.level !== 'exact'}
              title={feedbackTitle()}
              detail={feedbackDetail()}
              peek={false}
              onContinue={next}
            />
          )}
          <div
            className={cx(styles.foot, phase === 'checked' && styles.footHeld)}
            aria-hidden={phase === 'checked' || undefined}
          >
            <Button block disabled={!canCheck} onClick={check}>
              {typing ? t.chat.send : t.common.check}
            </Button>
          </div>
        </div>

        <Modal
          open={exitOpen}
          onClose={() => setExitOpen(false)}
          showClose={false}
          role="alertdialog"
          title={t.chat.exitTitle}
          illustration={<Cat mascot={partner} mood="sad" size={120} label="" />}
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
