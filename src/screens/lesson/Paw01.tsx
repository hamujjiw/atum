import { useEffect, useId, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ListenButton } from '@/components/exercises/ListenButton'
import { MatchExercise } from '@/components/exercises/MatchExercise'
import { Button, Cat, ChoiceButton, Icon, IconButton, Jp, ProgressBar } from '@/components/ui'
import {
  gradePawWrite,
  paw01,
  pawCorrection,
  pawEvidence,
  pawLine,
  pawReviewReady,
  pawWords,
  type Exercise,
  type PawAnswer,
  type PawGrade,
  type PawStep,
} from '@/domain/paw01'
import { useAppState } from '@/hooks/useAppState'
import { useKanaInput } from '@/hooks/useKanaInput'
import { AidContext, NO_AID, PLACEMENT_AID } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { localeService } from '@/services/local/localeService'
import { finishPawStep } from '@/services/local/progressService'
import { t } from '@/strings'
import styles from './Paw01.module.css'

const copy = t.paw01
const local = (text: { id: string; en: string }) => text[localeService.locale]
const japanese = '([぀-ヿ一-鿿ー]+)'

function InlineText({ text }: { text: string }) {
  return text
    .split(new RegExp(japanese, 'u'))
    .map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
}

function Correction({
  grade,
  example,
}: {
  grade: PawGrade
  example?: ReturnType<typeof pawCorrection>
}) {
  const correct = grade.status === 'correct'
  const fragment = grade.status === 'retry' ? grade.fragment : undefined
  return (
    <p role="status" className={styles.feedback} data-correct={correct}>
      <Icon name={correct ? 'check' : 'close'} />
      <span>
        {fragment && (
          <>
            <Jp>{fragment}</Jp>
            {': '}
          </>
        )}
        <InlineText text={correct ? copy.correct : copy.reasons[grade.reason]} />
        {example && (
          <>
            <br />
            <Jp>{example.jp}</Jp>
            <br />
            {copy[example.pattern](local(example.roleMeaning))}
          </>
        )}
      </span>
    </p>
  )
}

function Teaching({ card, onNext }: { card: PawStep['cards'][number]; onNext: () => void }) {
  return (
    <>
      {'words' in card ? (
        <dl className={styles.words}>
          {card.words.map((id) => {
            const word = pawWords[id]!
            return (
              <div key={id}>
                <dt lang="ja">{word.jp}</dt>
                <dd>{local(word.meaning)}</dd>
              </div>
            )
          })}
        </dl>
      ) : (
        <>
          <h2 className={styles.jp} lang="ja">
            {card.pattern === 'identity' ? '〜は〜です' : '〜じゃないです'}
          </h2>
          <p className={styles.explanation}>
            <InlineText text={local(card.body)} />
          </p>
          <ul className={styles.examples}>
            {card.examples.map((example) => {
              const jp = pawLine(example)
              const meaning = copy[example.pattern](local(pawWords[example.predicate]!.meaning))
              return (
                <li key={jp}>
                  <span>
                    <Jp>{jp}</Jp>
                    <br />
                    {meaning}
                  </span>
                  <ListenButton text={jp} />
                </li>
              )
            })}
          </ul>
        </>
      )}
      <Button block onClick={onNext}>
        {t.common.continue}
      </Button>
    </>
  )
}

function Writing({
  question,
  proof,
  onMistake,
  onNext,
}: {
  question: Extract<Exercise, { kind: 'write' }>
  proof: boolean
  onMistake: () => void
  onNext: (value: string) => void
}) {
  const id = useId()
  const [value, setValue] = useState('')
  const [grade, setGrade] = useState<PawGrade | null>(null)
  const kanaInput = useKanaInput(setValue)
  return (
    <form
      className={styles.exercise}
      onSubmit={(event) => {
        event.preventDefault()
        if (!grade && value.trim()) {
          const result = gradePawWrite(question, value)
          if (result.status === 'retry') onMistake()
          setGrade(result)
        } else if (grade?.status === 'correct' || (grade?.status === 'retry' && proof))
          onNext(value)
        else if (grade) setGrade(null)
      }}
    >
      {question.npc && (
        <div className={styles.npc}>
          <Cat mood="happy" size={64} label="" />
          <Jp>{pawLine(question.npc)}</Jp>
        </div>
      )}
      <label className={styles.prompt} htmlFor={id}>
        <InlineText text={local(question.prompt)} />
      </label>
      <input
        id={id}
        className={styles.input}
        lang="ja"
        value={value}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        readOnly={grade !== null}
        {...kanaInput}
      />
      {grade && (
        <Correction
          grade={grade}
          example={grade.status === 'retry' ? pawCorrection(question, value) : undefined}
        />
      )}
      <Button block type="submit" disabled={!value.trim()}>
        {!grade
          ? t.common.check
          : grade.status === 'correct' || (grade.status === 'retry' && proof)
            ? t.common.continue
            : copy.tryAgain}
      </Button>
    </form>
  )
}

function Understanding({
  question,
  proof,
  onMistake,
  onNext,
}: {
  question: Extract<Exercise, { kind: 'read' | 'listen' }>
  proof: boolean
  onMistake: () => void
  onNext: (value: number) => void
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const correct = selected === question.answer
  return (
    <div className={styles.exercise}>
      <h2 className={styles.prompt}>{copy[question.kind]}</h2>
      {question.kind === 'listen' ? (
        <div className={styles.audio}>
          {question.lines.map((line, index) => (
            <ListenButton key={index} text={pawLine(line)} label={copy.audioLine(index + 1)} />
          ))}
        </div>
      ) : (
        <p className={styles.jp} lang="ja">
          {question.lines.map(pawLine).join('。')}
        </p>
      )}
      {question.choices.map((choice, index) => (
        <ChoiceButton
          key={index}
          onClick={() => setSelected(index)}
          state={
            checked
              ? index === question.answer
                ? 'correct'
                : index === selected
                  ? 'wrong'
                  : 'disabled'
              : index === selected
                ? 'selected'
                : 'idle'
          }
        >
          {choice
            .map((line) => copy[line.pattern](local(pawWords[line.predicate]!.meaning)))
            .join(' / ')}
        </ChoiceButton>
      ))}
      {checked && <p role="status">{correct ? copy.correct : copy.wrong}</p>}
      <Button
        block
        disabled={selected === null}
        onClick={() => {
          if (selected === null) return
          if (!checked) {
            if (!correct) onMistake()
            setChecked(true)
          } else if (correct || proof) onNext(selected)
          else {
            setChecked(false)
            setSelected(null)
          }
        }}
      >
        {!checked ? t.common.check : correct || proof ? t.common.continue : copy.tryAgain}
      </Button>
    </div>
  )
}

function Vocabulary({
  exercise,
  onNext,
}: {
  exercise: Extract<Exercise, { kind: 'match' }>
  onNext: (value: boolean) => void
}) {
  const [hadMistake, setHadMistake] = useState<boolean | null>(null)
  const question = useMemo(
    () => ({
      id: exercise.key,
      type: 'L05' as const,
      items: [],
      pairs: exercise.words.map((id): [string, string] => {
        const word = pawWords[id]!
        return [word.jp, local(word.meaning)]
      }),
    }),
    [exercise],
  )

  return (
    <div className={styles.exercise}>
      <AidContext.Provider value={NO_AID}>
        <MatchExercise question={question} onDone={setHadMistake} />
      </AidContext.Provider>
      <Button block disabled={hadMistake === null} onClick={() => onNext(!hadMistake)}>
        {t.common.continue}
      </Button>
    </div>
  )
}

export function Paw01() {
  const { progress } = useAppState()
  const navigate = useNavigate()
  const [section, setSection] = useState(() => {
    const next = paw01.steps.findIndex(({ key }) => !pawEvidence(progress, key))
    return next === -1 ? paw01.steps.length : next
  })
  const [position, setPosition] = useState(0)
  const [answers, setAnswers] = useState<PawAnswer[]>([])
  const [missed, setMissed] = useState(false)
  const [hadMistake, setHadMistake] = useState(false)
  const current = paw01.steps[section]
  const waiting = current?.key === 'review' && !pawReviewReady(progress)
  const card = current?.cards[position]
  const question = current?.exercises[position - current.cards.length]
  const proof = current?.key === 'palm' || current?.key === 'review'
  const count = current ? current.cards.length + current.exercises.length : 0
  const back = () => navigate('/belajar')
  const markMistake = () => setHadMistake(true)
  useEffect(() => () => audioService.stop(), [section, position])

  const next = (answer: PawAnswer) => {
    if (!current) return
    const all = [...answers, answer]
    const stepHadMistake = hadMistake || answer === false
    if (position + 1 < count) {
      setHadMistake(stepHadMistake)
      setAnswers(all)
      setPosition(position + 1)
    } else if (finishPawStep(current, all, stepHadMistake)) {
      setHadMistake(false)
      setAnswers([])
      setPosition(0)
      setSection(section + 1)
    } else {
      setHadMistake(stepHadMistake)
      setMissed(true)
    }
  }

  return (
    <AidContext.Provider value={PLACEMENT_AID}>
      <main className={styles.screen}>
        <header className={styles.top}>
          <IconButton icon="chevronLeft" label={t.common.back} onClick={back} />
          <ProgressBar value={section / paw01.steps.length} label={copy.title} tone="primary" />
        </header>
        <div className={styles.body}>
          <h1 className={styles.title}>
            {current && !waiting ? local(current.title) : copy.title}
          </h1>
          {waiting || !current ? (
            <>
              <Cat mood="cheer" size={120} label="" />
              <p>{waiting ? copy.wait : copy.mastered}</p>
              <Button block onClick={back}>
                {t.common.continue}
              </Button>
            </>
          ) : missed ? (
            <>
              <p role="status">{copy.productionRetry}</p>
              <Button
                block
                onClick={() => {
                  setMissed(false)
                  setAnswers([])
                  setPosition(0)
                }}
              >
                {copy.sectionRetry}
              </Button>
            </>
          ) : card ? (
            <Teaching card={card} onNext={() => setPosition(position + 1)} />
          ) : question?.kind === 'write' ? (
            <Writing
              key={question.key}
              question={question}
              proof={proof}
              onMistake={markMistake}
              onNext={next}
            />
          ) : question?.kind === 'match' ? (
            <Vocabulary key={question.key} exercise={question} onNext={next} />
          ) : question ? (
            <Understanding
              key={question.key}
              question={question}
              proof={proof}
              onMistake={markMistake}
              onNext={next}
            />
          ) : null}
        </div>
      </main>
    </AidContext.Provider>
  )
}
