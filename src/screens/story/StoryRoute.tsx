import type { Outcome } from '@/services/types'
import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import type { Reward } from '@/components/app/RewardFly'
import { HintText } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import {
  Button,
  Cat,
  ChoiceButton,
  IconButton,
  Jp,
  ProgressBar,
  type ChoiceState,
} from '@/components/ui'
import { hasKanji } from '@/domain/hints'
import { isWearable } from '@/domain/outfit'
import { shuffle } from '@/domain/shuffle'
import { unitDone } from '@/domain/pawMap'
import { storyKey, type StoryLine } from '@/domain/story'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useCatName } from '@/hooks/useMascot'
import { audioService, progressService } from '@/services'
import { course, storyOf } from '@/services/local/contentService'
import { t } from '@/strings'
import { sceneUrl } from '../chat/scenes'
import { Loading } from '../lesson/NotReady'
import { Summary, SummaryButton } from '../lesson/Summary'
import styles from './Story.module.css'

/** Cerita bergambar unit (tugas 22): panel bergambar, lalu 2-3 pertanyaan pemahaman. */
export function StoryRoute() {
  const { unitId = '' } = useParams()
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const story = storyOf(unitId)
  const passed = unitDone(course, progress, unitId)
  if (!story || (!passed && !admin)) return <Navigate to="/belajar" replace />
  return (
    <StoryReader
      key={unitId}
      unitId={unitId}
      onExit={(rewards) => navigate('/belajar', { state: { rewards } })}
    />
  )
}

function StoryReader({ unitId, onExit }: { unitId: string; onExit: (rewards?: Reward[]) => void }) {
  const story = storyOf(unitId)
  const { progress } = useAppState()
  const [previousAccuracy] = useState(() => progress.lessons[storyKey(unitId)]?.bestAccuracy ?? 0)
  const myName = useCatName()
  const [index, setIndex] = useState(0)
  const [lineIndex, setLineIndex] = useState(0)
  const [showMeaning, setShowMeaning] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [rewards, setRewards] = useState<Reward[]>([])
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [choices] = useState(() => story?.questions.map((question) => shuffle(question.choices)))
  useEffect(() => () => audioService.stop(), [index, lineIndex])
  useEffect(() => {
    if (!story) return
    audioService.preload(
      story.panels.flatMap((entry) =>
        entry.lines.map((item) => ({ text: item.jp, speaker: item.who })),
      ),
    )
  }, [story])
  if (!story || !choices) return null

  const panels = story.panels.length
  const total = panels + story.questions.length
  const done = index >= total
  const panel = story.panels[index]
  const question = story.questions[index - panels]
  const nameOf = (who: StoryLine['who']) => (who === 'me' ? t.story.you : t.mascots[who].name)
  const line = panel?.lines[lineIndex]

  const next = () => {
    if (panel && lineIndex + 1 < panel.lines.length) {
      setLineIndex(lineIndex + 1)
      setShowMeaning(false)
      return
    }
    setLineIndex(0)
    setPicked(null)
    setShowMeaning(false)
    if (index + 1 === total) {
      audioService.cue('done')
      void progressService
        .completeStory({ unitId, correct, total: story.questions.length })
        .then((outcome) => {
          const earned: Reward[] = []
          if (outcome.streak.increased) earned.push({ kind: 'streak', amount: 1 })
          setRewards(earned)
          setOutcome(outcome)
        })
    }
    setIndex(index + 1)
  }

  const choose = (choice: string) => {
    if (picked !== null || !question) return
    setPicked(choice)
    const right = choice === question.answer
    audioService.cue(right ? 'correct' : 'wrong')
    if (right) setCorrect((count) => count + 1)
  }

  const stateOf = (choice: string): ChoiceState => {
    if (picked === null) return 'idle'
    if (choice === question?.answer) return 'correct'
    return choice === picked ? 'wrong' : 'disabled'
  }

  if (done) {
    if (!outcome) return <Loading />
    return (
      <Summary
        title={t.story.doneTitle}
        outcome={outcome}
        stats={[
          { label: t.summary.accuracy, value: `${correct}/${story.questions.length}`, tone: 'acc' },
        ]}
        learning={{
          label: story.title,
          kind: 'accuracy',
          before: Math.round(previousAccuracy * 100),
          done: Math.round(Math.max(previousAccuracy, correct / story.questions.length) * 100),
          total: 100,
        }}
        actions={<SummaryButton onClick={() => onExit(rewards)}>{t.story.back}</SummaryButton>}
      />
    )
  }

  return (
    <main className={styles.screen}>
      <div className={styles.top}>
        <IconButton icon="close" label={t.common.close} onClick={() => onExit(rewards)} />
        <span className={styles.title}>{story.title}</span>
        <span className={styles.count}>
          {Math.min(index + 1, total)}/{total}
        </span>
      </div>
      <div className={styles.progress}>
        <ProgressBar
          value={index / total}
          label={t.story.progress(Math.min(index + 1, total), total)}
          tone="primary"
          segments={total}
        />
      </div>

      {panel && (
        <div className={styles.reader}>
          <section key={index} className={styles.panel} aria-label={t.story.panel(index + 1)}>
            <img className={styles.scene} src={sceneUrl(panel.scene)} alt="" />
            <div className={styles.cats} data-count={panel.cats.length}>
              {panel.cats.map((entry, entryIndex) => {
                const facing =
                  panel.cats.length >= 2
                    ? entryIndex === 0
                      ? 'right'
                      : entryIndex === panel.cats.length - 1
                        ? 'left'
                        : 'front'
                    : 'front'
                return (
                  <div key={entry.who} className={styles.cat}>
                    {entry.who === 'me' ? (
                      <Cat mood={entry.mood} facing={facing} size="100%" label={myName} />
                    ) : (
                      <Cat
                        mascot={entry.who}
                        mood={entry.mood}
                        facing={facing}
                        outfit={isWearable(entry.outfit) ? entry.outfit : undefined}
                        size="100%"
                        label={t.mascots[entry.who].name}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </section>
          <p className={styles.caption}>{panel.caption}</p>
          {line && (
            <div className={styles.dialogue} aria-live="polite">
              <div className={styles.speaker}>
                <span>{nameOf(line.who)}</span>
                <span aria-label={t.story.dialogue(lineIndex + 1, panel.lines.length)}>
                  {lineIndex + 1}/{panel.lines.length}
                </span>
              </div>
              <div className={styles.bubble} data-side={line.who === 'me' ? 'me' : 'them'}>
                <ListenButton text={line.jp} options={{ speaker: line.who }} />
                <HintText text={line.jp} className={styles.jp} />
              </div>
              {showMeaning && <p className={styles.meaning}>{line.meaning}</p>}
            </div>
          )}
        </div>
      )}

      {question && (
        <div className={styles.question} data-checked={picked !== null || undefined}>
          {picked === null && <Cat mood="idle" size={88} label="" />}
          <span className={styles.kicker}>{t.story.question}</span>
          <h1 className={styles.prompt}>
            {hasKanji(question.prompt) ? <Jp>{question.prompt}</Jp> : question.prompt}
          </h1>
          <div className={styles.choices}>
            {(choices[index - panels] ?? []).map((choice) => (
              <ChoiceButton
                key={choice}
                state={stateOf(choice)}
                className={!hasKanji(choice) && choice.length > 44 ? styles.choiceLong : undefined}
                onClick={() => choose(choice)}
              >
                {hasKanji(choice) ? <Jp>{choice}</Jp> : choice}
              </ChoiceButton>
            ))}
          </div>
        </div>
      )}

      {!(question && picked !== null) && (
        <div className={styles.foot}>
          {panel && (
            <Button
              variant="ghost"
              aria-pressed={showMeaning}
              onClick={() => setShowMeaning(!showMeaning)}
            >
              {showMeaning ? t.story.hideMeaning : t.story.showMeaning}
            </Button>
          )}
          <Button block disabled={Boolean(question) && picked === null} onClick={next}>
            {t.common.continue}
          </Button>
        </div>
      )}
      {question && picked !== null && (
        <FeedbackPanel
          inline
          compact
          correct={picked === question.answer}
          title={picked === question.answer ? t.chat.exact : t.feedback.wrong}
          onContinue={next}
        />
      )}
    </main>
  )
}
