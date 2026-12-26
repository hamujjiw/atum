import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { useMixedKanaInput, useTypeToFocus, type KanaScriptMode } from '@/hooks/useKanaInput'
import { useShortScreen, useViewport } from '@/hooks/useLayoutScale'
import { BottomSheet, Icon, Jp } from '@/components/ui'
import { KanjiRuby } from '@/components/ui/KanjiRuby'
import { useAid } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { AUDIO_FAILED_EVENT } from '@/services/local/audioService'
import { wordReadingOf } from '@/services/local/contentService'
import type { PatternNoteRef, TypeQuestion } from '@/domain/content'
import { optionalChunk } from '@/lib/staleVoiceReload'
import { t } from '@/strings'
import { KanaScriptToggle } from './KanaScriptToggle'
import { ListenButton } from './ListenButton'
import { Speech } from './Speech'
import { Utterance } from './Utterance'
import styles from './Exercises.module.css'

type PatternNoteView = ComponentType<{ note: PatternNoteRef }>
const loadPatternNote = () =>
  optionalChunk(() => import('@/components/app/PatternNote').then((module) => module.PatternNote))

interface TypeExerciseProps {
  question: TypeQuestion
  checked: boolean
  correct: boolean | null
  value: string
  onChange: (value: string) => void
  autoAudio?: boolean
  intro?: ReactNode
  fragment?: string
  annotateSubmitted?: boolean
  /** Jawaban salah di HP pendek dan desktop: sembunyikan petunjuk ketik agar jawaban pengguna tetap terlihat di atas lembar koreksi. */
  reviewingCorrection?: boolean
  onScriptChange?: (mode: KanaScriptMode) => void
}

const pronounReadings: Record<string, string> = {
  私: 'わたし',
  僕: 'ぼく',
  俺: 'おれ',
  貴方: 'あなた',
  貴女: 'あなた',
  貴男: 'あなた',
  君: 'きみ',
  前: 'まえ',
}

function SubmittedText({ value }: { value: string }) {
  return value.split(/([\p{Script=Han}々]+(?:[ \t]+[\p{Script=Han}々]+)*)/u).map((part, index) => {
    if (index % 2 === 0) return part
    const compact = part.replace(/\s/g, '')
    const kana = pronounReadings[compact] ?? wordReadingOf(compact)
    return kana ? <KanjiRuby key={index} text={part} kana={kana} /> : part
  })
}

function MarkedAnswer({
  value,
  fragment,
  correct,
  annotate,
}: {
  value: string
  fragment?: string
  correct: boolean | null
  annotate: boolean
}) {
  const letters = [...value.matchAll(/.[\p{M}\uFF9E\uFF9F]*/gsu)].flatMap(({ 0: raw, index }) =>
    raw
      .normalize('NFKC')
      .replace(/[\s、,]/g, '')
      .split('')
      .map((letter) => ({
        letter,
        start: index,
        end: index + raw.length,
      })),
  )
  const at = fragment
    ? letters
        .map(({ letter }) => letter)
        .join('')
        .indexOf(fragment)
    : -1
  const start = letters[at]?.start
  const end = fragment ? letters[at + fragment.length - 1]?.end : undefined
  const render = (text: string) => (annotate ? <SubmittedText value={text} /> : text)
  return (
    <p
      className={`${styles.typeInput} ${styles.submittedAnswer}`}
      lang="ja"
      data-state={correct ? 'correct' : 'wrong'}
    >
      {start === undefined ? (
        render(value)
      ) : (
        <>
          {render(value.slice(0, start))}
          <mark className={styles.answerFragment}>{render(value.slice(start, end))}</mark>
          {render(value.slice(end))}
        </>
      )}
    </p>
  )
}

export function TypeExercise({
  question,
  checked,
  correct,
  value,
  onChange,
  autoAudio = true,
  intro,
  fragment,
  annotateSubmitted = false,
  reviewingCorrection = false,
  onScriptChange,
}: TypeExerciseProps) {
  const { audio } = useAid()
  const short = useShortScreen()
  const { desktop } = useViewport()
  const review = reviewingCorrection && (short || desktop) && checked && correct === false
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const kana = useMixedKanaInput(value, onChange, {
    fixedScript: question.script,
    resetKey: question.id,
  })
  useTypeToFocus(input, !checked)
  const katakana = kana.katakana
  const { note } = question
  const [noteOpen, setNoteOpen] = useState(false)
  const [PatternNote, setPatternNote] = useState<PatternNoteView | 'failed' | null>(null)
  const preview = checked ? null : kana.preview
  const [audioFailedFor, setAudioFailedFor] = useState<string | null>(null)
  const audioHint = Boolean(question.audioText) && audioFailedFor === question.id

  useEffect(() => {
    if (!note) return
    let alive = true
    loadPatternNote().then(
      (view) => alive && setPatternNote(() => view),
      () => alive && setPatternNote('failed'),
    )
    return () => {
      alive = false
    }
  }, [note])

  useEffect(() => {
    onScriptChange?.(kana.mode)
  }, [kana.mode, onScriptChange])

  useEffect(() => {
    if (!question.audioText) return
    const onFail = () => setAudioFailedFor(question.id)
    const offSpeak = audioService.onSpeakingChange(() => {
      if (audioService.isSpeaking()) setAudioFailedFor(null)
    })
    window.addEventListener(AUDIO_FAILED_EVENT, onFail)
    return () => {
      window.removeEventListener(AUDIO_FAILED_EVENT, onFail)
      offSpeak()
    }
  }, [question])

  useEffect(() => {
    input.current?.focus({ preventScroll: true })
    const spoken = question.audioText ?? question.speakerLine
    if (spoken && autoAudio && audio) audioService.play(spoken)
    return () => audioService.stop()
  }, [question, autoAudio, audio])

  const title = question.instruction
    ? question.instruction
        .split(/([\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}ー]+)/u)
        .map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
    : question.audioText
      ? t.questions.L07Listen
      : question.script === 'kata'
        ? t.questions.L07Kata
        : question.script === 'hira'
          ? t.questions.L07Kana
          : t.questions.L07

  const hasHint = Boolean(
    question.prompt.hint || question.prompt.startsWith || question.prompt.polite,
  )

  return (
    <>
      {question.speakerLine ? (
        <Utterance title={title} text={question.speakerLine} />
      ) : hasHint ? (
        <div className={styles.headText}>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.muted} id={`${id}-hint`}>
            {question.prompt.hint ??
              (question.prompt.startsWith ? (
                <>
                  {t.questions.L07StartsWith} <Jp>{`${question.prompt.startsWith}…`}</Jp>
                </>
              ) : (
                t.questions.L07Polite
              ))}
          </p>
        </div>
      ) : (
        <h1 className={styles.title}>{title}</h1>
      )}
      {!question.instruction && (
        <>
          <Speech>
            {question.audioText && <ListenButton text={question.audioText} required />}
            <span className={styles.bubbleText}>{question.prompt.id}</span>
          </Speech>
          {audioHint && (
            <p className={styles.audioFallbackHint} data-audio-hint>
              {t.questions.audioFallbackHint}
            </p>
          )}
        </>
      )}
      {intro}
      <div className={styles.typeField}>
        {note && !checked && PatternNote !== 'failed' && (
          <button
            type="button"
            className={styles.noteButton}
            aria-haspopup="dialog"
            onClick={() => {
              // Dialog mengembalikan fokus ke elemen sebelumnya, jadi sesudah ditutup pengguna langsung mengetik lagi.
              input.current?.focus({ preventScroll: true })
              setNoteOpen(true)
            }}
          >
            <Icon name="pattern" size={18} />
            <span>{t.questions.seePattern}</span>
          </button>
        )}
        {fragment || (checked && annotateSubmitted && /[\p{Script=Han}々]/u.test(value)) ? (
          <MarkedAnswer
            value={value}
            fragment={fragment}
            correct={correct}
            annotate={annotateSubmitted}
          />
        ) : (
          <>
            {!question.instruction && (
              <label htmlFor={id} className="sr-only">
                {t.questions.yourAnswer}
              </label>
            )}
            <input
              ref={input}
              id={id}
              className={styles.typeInput}
              lang="ja"
              aria-label={question.instruction}
              aria-describedby={hasHint && !question.speakerLine ? `${id}-hint` : undefined}
              value={value}
              placeholder={t.questions.typePlaceholder}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              readOnly={checked}
              data-state={checked ? (correct ? 'correct' : 'wrong') : undefined}
              {...kana.inputProps}
            />
          </>
        )}
        {!review && (
          <div
            className={
              kana.canSwitch && !checked
                ? `${styles.chipRow} ${styles.chipRowSplit}`
                : styles.chipRow
            }
          >
            {preview ? (
              <span className={styles.kanaPreview} lang="ja" aria-live="polite" data-kana-preview>
                <span aria-hidden="true">→</span> {preview}
              </span>
            ) : (
              <span className={styles.typeHint}>
                {katakana ? t.questions.typeHintKata : t.questions.typeHint}
              </span>
            )}
            {kana.canSwitch && !checked && (
              <KanaScriptToggle
                mode={kana.mode}
                onChange={kana.setMode}
                inputRef={input}
                className={styles.kanaToggleRight}
              />
            )}
          </div>
        )}
      </div>
      {note && PatternNote !== 'failed' && (
        <BottomSheet
          open={noteOpen && !checked}
          onClose={() => setNoteOpen(false)}
          title={<Jp>{note.title}</Jp>}
        >
          {noteOpen && PatternNote && <PatternNote note={note} />}
        </BottomSheet>
      )}
    </>
  )
}
