import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import player from '@/components/player/Player.module.css'
import { Button, ChoiceButton, Icon, IconButton, Jp, ProgressBar } from '@/components/ui'
import {
  KANA_STAGE_PATH,
  kanaPassed,
  marksLessonQuestions,
  marksScripts,
  type MarksQuestion,
} from '@/domain/kanaGate'
import { useAppState } from '@/hooks/useAppState'
import { cx } from '@/lib/cx'
import { audioService, progressService } from '@/services'
import { AUDIO_FAILED_EVENT } from '@/services/local/audioService'
import { kanaTable } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './KanaMarksLesson.module.css'

const copy = t.kanaGate.marks

/** Aturan ゛ ゜ dengan romaji (romaji boleh di tahap kana, Keputusan bagian 1 Batas romaji). */
const RULES: readonly (readonly [string, string, string, string])[] = [
  ['か', 'ka', 'が', 'ga'],
  ['さ', 'sa', 'ざ', 'za'],
  ['た', 'ta', 'だ', 'da'],
  ['は', 'ha', 'ば', 'ba'],
  ['は', 'ha', 'ぱ', 'pa'],
]
const KATAKANA: readonly (readonly [string, string, string, string])[] = [
  ['カ', 'ka', 'ガ', 'ga'],
  ['ト', 'to', 'ド', 'do'],
]

const play = (kana: string) => audioService.play(kana, { speaker: 'kana' })

function Letter({ kana, romaji }: { kana: string; romaji: string }) {
  return (
    <button
      type="button"
      className={styles.letter}
      aria-label={`${t.common.listen} ${kana} ${romaji}`}
      onClick={() => play(kana)}
    >
      <Jp glyph className={styles.kana}>
        {kana}
      </Jp>
      <span className={styles.romaji}>{romaji}</span>
    </button>
  )
}

function RuleRow({ rule }: { rule: readonly [string, string, string, string] }) {
  const [from, fromRomaji, to, toRomaji] = rule
  return (
    <li className={styles.rule}>
      <Letter kana={from} romaji={fromRomaji} />
      <Icon name="chevronRight" size={18} className={styles.arrow} />
      <Letter kana={to} romaji={toRomaji} />
    </li>
  )
}

/**
 * Pelajaran "Huruf bertitik" (keputusan pemilik 2 Desember 2026): aturan ゛ ゜ sekali, lalu ±10 soal acak dari 50 huruf
 * bertitik. Terbuka setelah 46 + 46 huruf dasar dan menjadi syarat tes kana.
 */
export function KanaMarksLesson() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, progress, srs } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  // Hanya aksara yang huruf dasarnya sudah dikenal: yang baru beres hiragana belum diuji ガ atau パ.
  const [scripts] = useState(() => marksScripts(kanaTable, srs.items, progress.kana))
  const withKatakana = scripts.length === 0 || scripts.includes('kata')
  // Yang baru tuntas satu huruf diarahkan kembali ke tab Huruf, kecuali datang dari tes kana.
  const readyForTest = scripts.length !== 1 || location.state?.fromTest === true
  const [questions] = useState<MarksQuestion[]>(() =>
    marksLessonQuestions(kanaTable, Math.random, 10, scripts),
  )
  const [index, setIndex] = useState(-1)
  const [chosen, setChosen] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [audioFailedIndex, setAudioFailedIndex] = useState<number | null>(null)
  useEffect(() => () => audioService.stop(), [])

  const question = questions[index]
  const audioHint = question?.kind === 'listen' && audioFailedIndex === index
  useEffect(() => {
    if (question?.kind !== 'listen') return
    const onFail = () => setAudioFailedIndex(index)
    const offSpeak = audioService.onSpeakingChange(() => {
      if (audioService.isSpeaking()) setAudioFailedIndex(null)
    })
    window.addEventListener(AUDIO_FAILED_EVENT, onFail)
    return () => {
      window.removeEventListener(AUDIO_FAILED_EVENT, onFail)
      offSpeak()
    }
  }, [question, index])
  useEffect(() => {
    if (question?.kind === 'listen' && autoAudio) play(question.kana)
    return () => audioService.stop()
  }, [question, autoAudio])

  const back = () => navigate('/kana', { state: { script: location.state?.script } })
  const done = index >= questions.length

  const top = (
    <header className={player.top}>
      <IconButton icon="close" label={t.kanaGate.back} onClick={back} />
      {index >= 0 && !done && (
        <div className={styles.bar}>
          <ProgressBar
            value={index / questions.length}
            tone="primary"
            label={copy.progress(index + 1, questions.length)}
          />
        </div>
      )}
    </header>
  )

  if (index < 0)
    return (
      <main className={player.screen}>
        {top}
        <section className={cx(player.body, styles.body)} aria-labelledby="marks-title">
          <h1 id="marks-title" className={styles.title}>
            {copy.title}
          </h1>
          <p className={cx(page.small, styles.center)}>{copy.rule}</p>
          <ul className={styles.rules}>
            {RULES.map((rule) => (
              <RuleRow key={rule[2]} rule={rule} />
            ))}
          </ul>
          {withKatakana && (
            <>
              <p className={cx(page.micro, styles.center)}>{copy.katakana}</p>
              <ul className={styles.rules}>
                {KATAKANA.map((rule) => (
                  <RuleRow key={rule[2]} rule={rule} />
                ))}
              </ul>
            </>
          )}
        </section>
        <div className={player.dock}>
          <div className={player.foot}>
            <Button block onClick={() => setIndex(0)}>
              {copy.start}
            </Button>
          </div>
        </div>
      </main>
    )

  if (done)
    return (
      <main className={player.screen}>
        {top}
        <section
          className={cx(player.body, styles.body, styles.doneBody)}
          aria-labelledby="marks-done"
        >
          <span className={styles.doneIcon}>
            <Icon name="check" size={32} />
          </span>
          <h1 id="marks-done" className={styles.title}>
            {copy.doneTitle}
          </h1>
          <p className={cx(page.small, styles.center)}>
            {copy.doneScore(correct, questions.length)}
          </p>
        </section>
        <div className={player.dock}>
          <div className={cx(player.foot, styles.stack)}>
            {!kanaPassed(progress.kana) && readyForTest && (
              <Button
                block
                onClick={() => navigate(`${KANA_STAGE_PATH}/tes`, { state: location.state })}
              >
                {copy.toTest}
              </Button>
            )}
            <Button
              block
              variant={!kanaPassed(progress.kana) && readyForTest ? 'secondary' : 'primary'}
              onClick={back}
            >
              {copy.backToKana}
            </Button>
          </div>
        </div>
      </main>
    )

  const answered = chosen !== null
  const next = () => {
    const last = index + 1 >= questions.length
    if (last) progressService.completeMarksLesson()
    setChosen(null)
    setIndex(index + 1)
  }

  return (
    <main className={player.screen}>
      {top}
      <section className={cx(player.body, styles.body)} aria-labelledby="marks-prompt">
        <h1 id="marks-prompt" className={styles.prompt}>
          {question!.kind === 'listen' ? copy.listen : copy.romaji}
        </h1>
        {question!.kind === 'listen' ? (
          <>
            <button
              type="button"
              className={styles.play}
              aria-label={t.kanaGate.hear}
              onClick={() => play(question!.kana)}
            >
              <Icon name="volume" size={36} />
            </button>
            {audioHint && (
              <p className={styles.audioFallbackHint} data-audio-hint>
                {t.questions.audioFallbackHint}
              </p>
            )}
          </>
        ) : (
          <Jp glyph className={styles.hero}>
            {question!.kana}
          </Jp>
        )}
        <div className={styles.choices} role="group" aria-labelledby="marks-prompt">
          {question!.options.map((option) => (
            <ChoiceButton
              key={option}
              align="center"
              lang={question!.kind === 'listen' ? 'ja' : undefined}
              className={question!.kind === 'listen' ? styles.kanaChoice : undefined}
              state={
                !answered
                  ? 'idle'
                  : option === question!.answer
                    ? 'correct'
                    : option === chosen
                      ? 'wrong'
                      : 'disabled'
              }
              onClick={() => {
                if (answered) return
                setChosen(option)
                if (option === question!.answer) setCorrect(correct + 1)
                if (question!.kind === 'romaji') play(question!.kana)
              }}
            >
              {option}
            </ChoiceButton>
          ))}
        </div>
        <p
          className={cx(styles.feedback, answered && chosen !== question!.answer && styles.miss)}
          aria-live="polite"
        >
          {answered
            ? chosen === question!.answer
              ? copy.right
              : copy.wrong(question!.answer)
            : ' '}
        </p>
      </section>
      <div className={player.dock}>
        <div className={cx(player.foot, styles.foot)}>
          <Button block disabled={!answered} onClick={next}>
            {t.common.continue}
          </Button>
        </div>
      </div>
    </main>
  )
}
