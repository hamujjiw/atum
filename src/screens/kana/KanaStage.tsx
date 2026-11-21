import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { LearningHandoff } from '@/components/app/LearningHandoff'
import page from '@/components/app/Page.module.css'
import exercise from '@/components/exercises/Exercises.module.css'
import { SpeakerCat } from '@/components/exercises/Speech'
import player from '@/components/player/Player.module.css'
import { Button, ChoiceButton, Icon, IconButton, Jp, ProgressBar } from '@/components/ui'
import {
  kanaAnswerCorrect,
  kanaPassed,
  kanaProgress,
  kanaQuestions,
  BEGINNER_PAW_PATH,
  KANA_GROUPS,
  KANA_STAGE_PATH,
  type KanaGroup,
  type KanaQuestion,
} from '@/domain/kanaGate'
import { useAppState } from '@/hooks/useAppState'
import { useKanaInput } from '@/hooks/useKanaInput'
import { cx } from '@/lib/cx'
import { audioService, localeService, progressService } from '@/services'
import { kanaTable } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './KanaStage.module.css'
import board from './KanaTable.module.css'

const learnPath = `${KANA_STAGE_PATH}/belajar`
const copy = t.kanaGate
const scripts = ['hira', 'kata'] as const
const groupPath = (group: KanaGroup) => `${learnPath}/${group.id}`
const japanese = /([\p{sc=Hiragana}\p{sc=Katakana}ー゛゜・、]+)/u

function MixedText({ text }: { text: string }) {
  return text.split(japanese).map((part, index) =>
    index % 2 ? (
      <span key={index} lang="ja">
        {part}
      </span>
    ) : (
      part
    ),
  )
}

export function KanaStage({ mode = 'home' }: { mode?: 'home' | 'learn' | 'test' }) {
  const { groupId } = useParams()
  const { progress } = useAppState()
  const navigate = useNavigate()
  const evidence = kanaProgress(progress.kana)
  const ready = kanaPassed(evidence)
  const remaining = KANA_GROUPS.filter((group) => !evidence.passed[group.id])
  const group = KANA_GROUPS.find((group) => group.id === groupId)
  const returning =
    progress.placement !== null ||
    Object.values(progress.lessons).some((lesson) => lesson.sessionsDone > 0)
  const go = (path: string) => {
    progressService.chooseKanaStart()
    navigate(path)
  }

  if (mode === 'test') {
    if (ready) return <Navigate to={KANA_STAGE_PATH} replace />
    return <KanaAttempt groups={remaining} back={KANA_STAGE_PATH} />
  }
  if (mode === 'learn' && groupId)
    return group ? (
      <KanaGroupLesson key={group.id} group={group} />
    ) : (
      <Navigate to={learnPath} replace />
    )

  if (mode === 'learn') {
    return (
      <main className={styles.page}>
        <Header back={KANA_STAGE_PATH} title={copy.learn} />
        <div className={page.page}>
          <ProgressBar
            value={(KANA_GROUPS.length - remaining.length) / KANA_GROUPS.length}
            label={copy.progress(KANA_GROUPS.length - remaining.length, KANA_GROUPS.length)}
          />
          {scripts.map((script) => (
            <section key={script} className={board.section}>
              <h2 className={page.sectionLabel}>{copy.script[script]}</h2>
              <div className={page.list}>
                {KANA_GROUPS.filter((group) => group.script === script).map((group) => (
                  <GroupLink key={group.id} group={group} passed={evidence.passed[group.id]} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    )
  }

  if (ready)
    return (
      <LearningHandoff title={copy.passed}>
        <Button block onClick={() => go(BEGINNER_PAW_PATH)}>
          {copy.basics}
        </Button>
        <Button block variant="secondary" onClick={() => go('/tes')}>
          {copy.findLevel}
        </Button>
        {returning && (
          <Button block variant="ghost" onClick={() => go('/belajar')}>
            {copy.resume}
          </Button>
        )}
      </LearningHandoff>
    )

  return (
    <LearningHandoff title={copy.title} detail={copy.intro} mood="idle">
      <Button block onClick={() => navigate(learnPath)}>
        {copy.learn}
      </Button>
      <Button block variant="secondary" onClick={() => navigate(`${KANA_STAGE_PATH}/tes`)}>
        {copy.test}
      </Button>
    </LearningHandoff>
  )
}

function GroupLink({
  group,
  passed,
  showScript,
}: {
  group: KanaGroup
  passed?: boolean
  showScript?: boolean
}) {
  return (
    <Link className={cx(page.row, page.rowButton)} to={groupPath(group)}>
      <span className={styles.grow}>
        {showScript && `${copy.script[group.script]} · `}
        <span>
          <MixedText text={copy.groups[group.family]} />
        </span>
      </span>
      {passed ? (
        <span className={cx(page.chip, styles.passed)}>
          <Icon name="check" size={16} /> {copy.doneGroup}
        </span>
      ) : (
        <Icon name="chevronRight" size={18} className={page.muted} />
      )}
    </Link>
  )
}

function Header({ back, title }: { back: string; title?: string }) {
  const navigate = useNavigate()
  return (
    <header className={page.topBar}>
      <IconButton icon="chevronLeft" label={copy.back} onClick={() => navigate(back)} />
      {title && (
        <h1 className={page.topTitle}>
          <MixedText text={title} />
        </h1>
      )}
    </header>
  )
}

function KanaGroupLesson({ group }: { group: KanaGroup }) {
  const [testing, setTesting] = useState(false)
  useEffect(() => () => audioService.stop(), [])
  if (testing) return <KanaAttempt groups={[group]} back={learnPath} />

  const section = { basic: 'gojuon', marks: 'dakuten', small: 'yoon' } as const
  const family = group.family
  const rows =
    family === 'basic' || family === 'marks' || family === 'small'
      ? kanaTable[group.script][section[family]]
      : []
  return (
    <main className={styles.page}>
      <Header back={learnPath} title={copy.groups[group.family]} />
      <div className={page.page}>
        <p className={cx(page.small, styles.center)}>
          <MixedText text={copy.explanations[group.id]} />
        </p>
        {rows.length > 0 && (
          <div className={cx(board.grid, family === 'small' && board.grid3)}>
            {rows.flat().map((cell, index) =>
              cell ? (
                <button
                  key={cell.id}
                  type="button"
                  className={cx(board.cell, styles.cell)}
                  onClick={() => audioService.play(cell.kana, { speaker: 'kana' })}
                >
                  <Jp glyph className={board.kana}>
                    {cell.kana}
                  </Jp>
                </button>
              ) : (
                <span key={index} />
              ),
            )}
          </div>
        )}
        <ul className={page.list}>
          {group.banks
            .flatMap((bank) =>
              bank.filter(
                (_, index) => index === 0 || (bank.length > 3 && index === bank.length - 1),
              ),
            )
            .map(([word, id, en]) => (
              <li key={word}>
                <Jp>{word}</Jp>
                <span className={page.grow}>{localeService.locale === 'en' ? en : id}</span>
                <IconButton
                  icon="volume"
                  label={`${copy.hear} ${word}`}
                  onClick={() => audioService.play(word)}
                />
              </li>
            ))}
        </ul>
        <Button
          block
          onClick={() => {
            audioService.stop()
            setTesting(true)
            window.scrollTo(0, 0)
          }}
        >
          {copy.checkGroup}
        </Button>
      </div>
    </main>
  )
}

function KanaAttempt({ groups, back }: { groups: readonly KanaGroup[]; back: string }) {
  const { progress } = useAppState()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState(() => ({
    ids: groups.map((group) => group.id),
    questions: kanaQuestions(groups, progress.kana),
  }))
  const [started, setStarted] = useState(false)
  const [answers, setAnswers] = useState<string[]>([])
  const [result, setResult] = useState<ReturnType<typeof progressService.recordKanaAttempt> | null>(
    null,
  )
  const { questions } = attempt
  const question = questions[answers.length]
  useEffect(() => () => audioService.stop(), [])

  if (result) {
    const canStart = kanaPassed(progress.kana)
    if (!result.length)
      return (
        <LearningHandoff title={canStart ? copy.passed : copy.doneGroup}>
          <Button
            block
            onClick={() => navigate(canStart ? KANA_STAGE_PATH : back, { replace: true })}
          >
            {t.common.continue}
          </Button>
        </LearningHandoff>
      )

    const wrong = questions.flatMap((entry, i) =>
      kanaAnswerCorrect(entry, answers[i] ?? '') ? [] : [{ entry, typed: answers[i] ?? '' }],
    )
    return (
      <main className={styles.page}>
        <Header back={back} title={copy.notYet} />
        <div className={page.page}>
          <div className={page.list}>
            {KANA_GROUPS.filter((group) => result.includes(group.id)).map((group) => (
              <GroupLink key={group.id} group={group} showScript />
            ))}
          </div>
          {wrong.length > 0 && (
            <ul className={page.list}>
              {wrong.map(({ entry, typed }, i) => (
                <li key={i}>
                  <span className={cx(page.grow, styles.correction)} lang="ja">
                    <Correction actual={typed} expected={entry.answer} />
                  </span>
                  <IconButton
                    icon="volume"
                    label={copy.hear}
                    onClick={() => audioService.play(entry.answer)}
                  />
                </li>
              ))}
            </ul>
          )}
          <Button
            block
            onClick={() => {
              const retry = KANA_GROUPS.filter((group) => result.includes(group.id))
              audioService.stop()
              setAttempt({
                ids: retry.map((group) => group.id),
                questions: kanaQuestions(retry, progress.kana),
              })
              setAnswers([])
              setResult(null)
              window.scrollTo(0, 0)
            }}
          >
            {copy.tryAgain}
          </Button>
        </div>
      </main>
    )
  }

  if (!question) return <Navigate to={back} replace />
  if (!started)
    return (
      <LearningHandoff title={copy.test} detail={copy.questions(questions.length)} mood="idle">
        <Button block onClick={() => setStarted(true)}>
          {t.common.continue}
        </Button>
        <Button block variant="ghost" onClick={() => navigate(back)}>
          {copy.back}
        </Button>
      </LearningHandoff>
    )

  return (
    <KanaPrompt
      key={answers.length}
      question={question}
      position={answers.length + 1}
      count={questions.length}
      onBack={() => navigate(back)}
      onAnswer={(answer) => {
        audioService.stop()
        const next = [...answers, answer]
        setAnswers(next)
        if (next.length === questions.length)
          setResult(progressService.recordKanaAttempt(attempt.ids, next))
      }}
    />
  )
}

function Correction({ actual, expected }: { actual: string; expected: string }) {
  const start = Array.from(expected).findIndex((char, index) => char !== actual[index])
  const boundary = start < 0 ? expected.length : start
  let end = expected.length
  let actualEnd = actual.length
  while (end > boundary && actualEnd > boundary && actual[actualEnd - 1] === expected[end - 1]) {
    end -= 1
    actualEnd -= 1
  }
  return (
    <>
      {actual && (
        <>
          {actual.slice(0, boundary)}
          <strong>{actual.slice(boundary, actualEnd)}</strong>
          {actual.slice(actualEnd)} →{' '}
        </>
      )}
      {expected.slice(0, boundary)}
      <strong>{expected.slice(boundary, end)}</strong>
      {expected.slice(end)}
    </>
  )
}

function KanaPrompt({
  question,
  position,
  count,
  onBack,
  onAnswer,
}: {
  question: KanaQuestion
  position: number
  count: number
  onBack: () => void
  onAnswer: (answer: string) => void
}) {
  const [value, setValue] = useState('')
  const [played, setPlayed] = useState<number[]>([])
  const input = useKanaInput(setValue, question.kind === 'type' && question.script === 'kata', {
    preserveKana: true,
  })

  return (
    <form
      className={player.screen}
      onSubmit={(event) => {
        event.preventDefault()
        if (value.trim()) onAnswer(value)
      }}
    >
      <header className={player.top}>
        <IconButton icon="close" label={copy.back} onClick={onBack} />
        <div className={player.barWrap}>
          <ProgressBar value={(position - 1) / count} label={t.lesson.progressLabel} />
        </div>
        <span className={player.topLabel}>{copy.progress(position, count)}</span>
      </header>
      <div className={player.body}>
        <h1 id="kana-prompt" className={exercise.title}>
          {question.kind === 'read' ? copy.read : copy.type}
        </h1>
        {question.kind === 'read' ? (
          <>
            <Jp as="div" glyph className={exercise.kanaCard}>
              {question.answer}
            </Jp>
            <div className={exercise.list} role="group" aria-label={t.questions.yourAnswer}>
              {question.options.map((option, index) => (
                <div key={option} className={styles.option}>
                  <IconButton
                    icon="volume"
                    label={copy.playOption(index + 1)}
                    onClick={() => {
                      audioService.play(option)
                      setPlayed((heard) => [...heard, index])
                    }}
                  />
                  <ChoiceButton
                    align="center"
                    state={value === option ? 'selected' : 'idle'}
                    className={exercise.rowChoice}
                    disabled={!played.includes(index)}
                    onClick={() => setValue(option)}
                  >
                    {copy.option(index + 1)}
                  </ChoiceButton>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className={cx(exercise.speech, styles.speech)}>
              <SpeakerCat />
              <div className={exercise.bubble}>
                <IconButton
                  icon="volume"
                  variant="soft"
                  label={copy.hear}
                  onClick={() => {
                    audioService.play(question.answer)
                    setPlayed([0])
                  }}
                />
                <span className={exercise.bubbleText}>
                  {copy.script[question.script]} ·{' '}
                  {question.meaning[localeService.locale === 'en' ? 1 : 0]}
                </span>
              </div>
            </div>
            <input
              {...input}
              className={exercise.typeInput}
              lang="ja"
              value={value}
              aria-labelledby="kana-prompt"
              disabled={!played.length}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              onKeyDown={(event) => {
                if (
                  event.key === 'Enter' &&
                  (event.nativeEvent.isComposing || event.keyCode === 229)
                )
                  event.preventDefault()
              }}
            />
          </>
        )}
      </div>
      <div className={player.dock}>
        <div className={player.foot}>
          <Button block type="submit" disabled={!value.trim()}>
            {t.common.continue}
          </Button>
          <Button block variant="ghost" onClick={() => onAnswer('')}>
            {t.placement.dontKnow}
          </Button>
        </div>
      </div>
    </form>
  )
}
