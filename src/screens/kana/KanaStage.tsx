import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { Button, Icon, IconButton } from '@/components/ui'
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
import { audioService, localeService, progressService } from '@/services'
import { kanaTable } from '@/services/local/contentService'
import { t } from '@/strings'
import styles from './KanaStage.module.css'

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
      <main className={styles.screen}>
        <Header back={KANA_STAGE_PATH} />
        <h1>{copy.learn}</h1>
        <p>{copy.progress(KANA_GROUPS.length - remaining.length, KANA_GROUPS.length)}</p>
        {scripts.map((script) => (
          <section key={script} className={styles.list}>
            <h2>{copy.script[script]}</h2>
            {KANA_GROUPS.filter((group) => group.script === script).map((group) => (
              <Link key={group.id} className={styles.row} to={groupPath(group)}>
                <span>
                  <MixedText text={copy.groups[group.family]} />
                </span>
                {evidence.passed[group.id] && (
                  <span className={styles.passed}>
                    <Icon name="check" size={17} /> {copy.doneGroup}
                  </span>
                )}
              </Link>
            ))}
          </section>
        ))}
      </main>
    )
  }

  return (
    <main className={styles.screen} data-step>
      <h1>{ready ? copy.passed : copy.title}</h1>
      {!ready && <p>{copy.intro}</p>}
      <div className={styles.actions}>
        {ready ? (
          <>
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
          </>
        ) : (
          <>
            <Button block onClick={() => navigate(learnPath)}>
              {copy.learn}
            </Button>
            <Button block variant="secondary" onClick={() => navigate(`${KANA_STAGE_PATH}/tes`)}>
              {copy.test}
            </Button>
          </>
        )}
      </div>
    </main>
  )
}

function Header({ back, children }: { back: string; children?: string }) {
  const navigate = useNavigate()
  return (
    <header className={styles.header}>
      <IconButton icon="chevronLeft" label={copy.back} onClick={() => navigate(back)} />
      {children && <span>{children}</span>}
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
    <main className={styles.screen}>
      <Header back={learnPath}>{copy.script[group.script]}</Header>
      <h1>
        <MixedText text={copy.groups[group.family]} />
      </h1>
      <p>
        <MixedText text={copy.explanations[group.id]} />
      </p>
      {rows.length > 0 && (
        <div className={styles.chart} data-small={family === 'small'}>
          {rows.flat().map((cell, index) =>
            cell ? (
              <button
                key={cell.id}
                type="button"
                lang="ja"
                onClick={() => audioService.play(cell.kana, { speaker: 'kana' })}
              >
                {cell.kana}
              </button>
            ) : (
              <span key={index} />
            ),
          )}
        </div>
      )}
      <ul className={styles.words}>
        {group.banks
          .flatMap((bank) =>
            bank.filter(
              (_, index) => index === 0 || (bank.length > 3 && index === bank.length - 1),
            ),
          )
          .map(([word, id, en]) => (
            <li key={word}>
              <button type="button" onClick={() => audioService.play(word)}>
                <span lang="ja">{word}</span>
                <span>{localeService.locale === 'en' ? en : id}</span>
                <Icon name="volume" size={19} />
              </button>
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
    const wrong = questions.flatMap((entry, i) =>
      kanaAnswerCorrect(entry, answers[i] ?? '') ? [] : [{ entry, typed: answers[i] ?? '' }],
    )
    return (
      <main className={styles.screen}>
        <Header back={back} />
        <h1>{result.length ? copy.notYet : canStart ? copy.passed : copy.doneGroup}</h1>
        {result.length > 0 && (
          <ul className={styles.list}>
            {KANA_GROUPS.filter((group) => result.includes(group.id)).map((group) => (
              <li key={group.id}>
                <Link className={styles.row} to={groupPath(group)}>
                  <span>
                    {copy.script[group.script]} · <MixedText text={copy.groups[group.family]} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {wrong.length > 0 && (
          <ul className={styles.list}>
            {wrong.map(({ entry, typed }, i) => (
              <li className={styles.correction} key={i}>
                <span lang="ja">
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
        {result.length > 0 ? (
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
        ) : (
          <Button
            block
            onClick={() => navigate(canStart ? KANA_STAGE_PATH : back, { replace: true })}
          >
            {t.common.continue}
          </Button>
        )}
      </main>
    )
  }

  if (!question) return <Navigate to={back} replace />
  return (
    <main className={styles.screen} data-step>
      <Header back={back}>
        {started ? copy.progress(answers.length + 1, questions.length) : undefined}
      </Header>
      {started ? (
        <KanaPrompt
          key={answers.length}
          question={question}
          onAnswer={(answer) => {
            audioService.stop()
            const next = [...answers, answer]
            setAnswers(next)
            if (next.length === questions.length)
              setResult(progressService.recordKanaAttempt(attempt.ids, next))
          }}
        />
      ) : (
        <>
          <h1>{copy.test}</h1>
          <p>{copy.questions(questions.length)}</p>
          <Button block onClick={() => setStarted(true)}>
            {t.common.continue}
          </Button>
        </>
      )}
    </main>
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
  onAnswer,
}: {
  question: KanaQuestion
  onAnswer: (answer: string) => void
}) {
  const [value, setValue] = useState('')
  const [played, setPlayed] = useState<number[]>([])
  const input = useKanaInput(setValue, question.kind === 'type' && question.script === 'kata', {
    preserveKana: true,
  })

  return (
    <form
      className={styles.prompt}
      onSubmit={(event) => {
        event.preventDefault()
        if (value.trim()) onAnswer(value)
      }}
    >
      <h1 id="kana-prompt">{question.kind === 'read' ? copy.read : copy.type}</h1>
      {question.kind === 'read' ? (
        <>
          <span className={styles.glyph} lang="ja">
            {question.answer}
          </span>
          <div className={styles.options}>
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
                <Button
                  block
                  variant={value === option ? 'primary' : 'secondary'}
                  aria-pressed={value === option}
                  disabled={!played.includes(index)}
                  onClick={() => setValue(option)}
                >
                  {copy.option(index + 1)}
                </Button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <Button
            variant="secondary"
            icon={<Icon name="volume" />}
            onClick={() => {
              audioService.play(question.answer)
              setPlayed([0])
            }}
          >
            {copy.hear}
          </Button>
          <p>
            {copy.script[question.script]} ·{' '}
            {question.meaning[localeService.locale === 'en' ? 1 : 0]}
          </p>
          <input
            {...input}
            className={styles.input}
            lang="ja"
            value={value}
            aria-labelledby="kana-prompt"
            disabled={!played.length}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229))
                event.preventDefault()
            }}
          />
        </>
      )}
      <Button block type="submit" disabled={!value.trim()}>
        {t.common.continue}
      </Button>
      <Button block variant="ghost" onClick={() => onAnswer('')}>
        {t.placement.dontKnow}
      </Button>
    </form>
  )
}
