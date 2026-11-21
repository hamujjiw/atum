import { useEffect, useId, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { ListenButton } from '@/components/exercises/ListenButton'
import { HintText } from '@/components/exercises/HintText'
import { MatchExercise } from '@/components/exercises/MatchExercise'
import { PatternExample } from '@/components/player/CardDeck'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import { TeachCard } from '@/components/player/TeachCard'
import player from '@/components/player/Player.module.css'
import { Button, Cat, ChoiceButton, IconButton, Jp, ProgressBar } from '@/components/ui'
import type { Item } from '@/domain/content'
import { fitSentence, JP_TOKEN } from '@/domain/layoutScale'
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
import { groupsOfText, useViewport } from '@/hooks/useLayoutScale'
import { AidContext, NO_AID, PLACEMENT_AID } from '@/hooks/useReadingAid'
import { audioService } from '@/services'
import { localeService } from '@/services/local/localeService'
import { finishPawStep } from '@/services/local/progressService'
import { t } from '@/strings'
import styles from './Paw01.module.css'

const copy = t.paw01
const local = (text: { id: string; en: string }) => text[localeService.locale]
const japanese = '([぀-ヿ一-鿿ー]+)'
const noReading = { romaji: false, furigana: false }
type PatternCard = Extract<PawStep['cards'][number], { pattern: string }>
const teaching = paw01.steps.map(({ cards }) =>
  cards.flatMap<Item | PatternCard>((card) =>
    'words' in card
      ? card.words.map((id) => {
          const word = pawWords[id]!
          return {
            id,
            type: 'vocab',
            jp: word.jp,
            audioText: word.jp,
            meaning: local(word.meaning),
          }
        })
      : [card],
  ),
)

function InlineText({ text }: { text: string }) {
  return text
    .split(new RegExp(japanese, 'u'))
    .map((part, index) => (index % 2 ? <Jp key={index}>{part}</Jp> : part))
}

function Sentence({ text, reserve = 0 }: { text: string; reserve?: number }) {
  const { column } = useViewport()
  const fit = fitSentence(groupsOfText(text), noReading, column - reserve)
  return (
    <HintText
      text={text}
      hints={false}
      reading={noReading}
      size={fit.size}
      balance={fit.lines > 1}
      lines={fit.lines}
    />
  )
}

function Teaching({ card, onNext }: { card: Item | PatternCard; onNext: () => void }) {
  const { column } = useViewport()
  if ('type' in card) return <TeachCard item={card} autoAudio={false} compact onContinue={onNext} />
  const pattern = card.pattern === 'identity' ? '〜は〜です' : '〜じゃないです'
  const fit = fitSentence(groupsOfText(pattern), noReading, column, [40, 28, 22, 20])
  const note = local(card.body)
  return (
    <>
      <section className={styles.pattern}>
        <header className={player.patternIntro}>
          <h1
            className={player.patternTitle}
            lang="ja"
            style={{ fontSize: `var(${JP_TOKEN[fit.size]})` }}
          >
            {pattern}
          </h1>
          {note && (
            <p className={player.patternSummary}>
              <InlineText text={note} />
            </p>
          )}
        </header>
        {card.examples.map((example) => {
          const jp = pawLine(example)
          const meaning = copy[example.pattern](local(pawWords[example.predicate]!.meaning))
          return (
            <PatternExample key={jp} example={{ jp, meaning, audioText: jp }} allowAid={false} />
          )
        })}
      </section>
      <Button block onClick={onNext}>
        {t.common.continue}
      </Button>
    </>
  )
}

function MarkedAnswer({ value, fragment }: { value: string; fragment: string }) {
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
  const match = letters
    .map(({ letter }) => letter)
    .join('')
    .indexOf(fragment)
  const start = letters[match]?.start
  const end = letters[match + fragment.length - 1]?.end
  return (
    <p className={`${styles.input} ${styles.submitted}`} lang="ja">
      {start === undefined ? (
        value
      ) : (
        <>
          {value.slice(0, start)}
          <mark className={styles.markedFragment}>{value.slice(start, end)}</mark>
          {value.slice(end)}
        </>
      )}
    </p>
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
  const advance = () => {
    if (grade?.status === 'correct' || (grade && proof)) onNext(value)
    else setGrade(null)
  }
  const example = grade?.status === 'retry' ? pawCorrection(question, value) : undefined
  const markedFragment =
    grade?.status === 'retry' && (grade.reason === 'role' || grade.reason === 'wrongTopic')
      ? grade.fragment
      : undefined
  const reason =
    grade && grade.status !== 'correct' && grade.reason !== 'wrongTopic' && !markedFragment
      ? copy.reasons[grade.reason]
      : undefined
  const prompt = <InlineText text={local(question.prompt)} />
  return (
    <form
      className={styles.exercise}
      onSubmit={(event) => {
        event.preventDefault()
        if (!grade && value.trim()) {
          const result = gradePawWrite(question, value)
          if (result.status === 'retry') onMistake()
          setGrade(result)
        } else if (grade) advance()
      }}
    >
      <h1 className={styles.prompt}>
        {markedFragment ? prompt : <label htmlFor={id}>{prompt}</label>}
      </h1>
      {question.npc && (
        <div className={styles.npc}>
          <Cat mood="happy" size={64} label="" />
          <Sentence text={pawLine(question.npc)} reserve={64} />
        </div>
      )}
      {markedFragment ? (
        <MarkedAnswer value={value} fragment={markedFragment} />
      ) : (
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
      )}
      {grade ? (
        <div className={styles.feedbackDock}>
          <FeedbackPanel
            correct={grade.status === 'correct'}
            title={grade.status === 'correct' ? copy.correct : undefined}
            peek={false}
            detail={
              grade.status !== 'correct' && (
                <>
                  {reason && <InlineText text={reason} />}
                  {example && (
                    <>
                      {reason && <br />}
                      <Sentence text={example.jp} reserve={122} />
                      {example.roleMeaning && (
                        <>
                          <br />
                          {copy[example.pattern](local(example.roleMeaning))}
                        </>
                      )}
                    </>
                  )}
                </>
              )
            }
            actionLabel={grade.status !== 'correct' && !proof ? copy.tryAgain : undefined}
            onContinue={advance}
          />
        </div>
      ) : (
        <Button block type="submit" disabled={!value.trim()}>
          {t.common.check}
        </Button>
      )}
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
  const advance = () => {
    if (selected === null) return
    if (correct || proof) onNext(selected)
    else {
      setChecked(false)
      setSelected(null)
    }
  }
  return (
    <div className={styles.exercise}>
      <h1 className={styles.prompt}>{copy[question.kind]}</h1>
      {question.kind === 'listen' ? (
        <div className={styles.audio}>
          {question.lines.map((line, index) => (
            <ListenButton key={index} text={pawLine(line)} label={copy.audioLine(index + 1)} />
          ))}
        </div>
      ) : (
        <Sentence text={question.lines.map(pawLine).join('。')} />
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
      {checked ? (
        <div className={styles.feedbackDock}>
          <FeedbackPanel
            correct={correct}
            title={correct ? copy.correct : copy.wrong}
            actionLabel={correct || proof ? undefined : copy.tryAgain}
            onContinue={advance}
          />
        </div>
      ) : (
        <Button
          block
          disabled={selected === null}
          onClick={() => {
            if (!correct) onMistake()
            setChecked(true)
          }}
        >
          {t.common.check}
        </Button>
      )}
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
        <MatchExercise question={question} showHint={false} onDone={setHadMistake} />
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
  const cards = teaching[section] ?? []
  const card = cards[position]
  const question = current?.exercises[position - cards.length]
  const proof = current?.key === 'palm' || current?.key === 'review'
  const count = current ? cards.length + current.exercises.length : 0
  const stepProgress = count > 0 && !waiting ? position / count : 0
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
          <ProgressBar
            value={(section + stepProgress) / paw01.steps.length}
            label={copy.title}
            tone="primary"
          />
        </header>
        <div className={styles.body}>
          {waiting || !current ? (
            <>
              <Cat mood="cheer" size={120} label="" />
              <h1 className={styles.title}>{waiting ? copy.wait : copy.mastered}</h1>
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
            <Teaching key={position} card={card} onNext={() => setPosition(position + 1)} />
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
