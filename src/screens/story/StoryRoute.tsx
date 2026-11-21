import { KobanDaily } from '@/components/app/KobanDaily'
import type { Outcome } from '@/services/types'
import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import type { Reward } from '@/components/app/RewardFly'
import { HintText } from '@/components/exercises/HintText'
import exercise from '@/components/exercises/Exercises.module.css'
import { Button, Cat, ChoiceButton, Icon, Jp, type ChoiceState } from '@/components/ui'
import { hasKanji } from '@/domain/hints'
import { isWearable } from '@/domain/outfit'
import { shuffle } from '@/domain/shuffle'
import type { StoryLine } from '@/domain/story'
import { useAdmin } from '@/hooks/useAdmin'
import { useAppState } from '@/hooks/useAppState'
import { useCatName } from '@/hooks/useMascot'
import { cx } from '@/lib/cx'
import { audioService, progressService } from '@/services'
import { storyOf } from '@/services/local/contentService'
import { t } from '@/strings'
import { sceneUrl } from '../chat/scenes'
import styles from './Story.module.css'

/** Cerita bergambar unit (tugas 22): panel bergambar, lalu 2-3 pertanyaan pemahaman. */
export function StoryRoute() {
  const { unitId = '' } = useParams()
  const navigate = useNavigate()
  const { progress } = useAppState()
  const admin = useAdmin()
  const story = storyOf(unitId)
  const passed = progress.units[unitId]?.status === 'completed'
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
  const myName = useCatName()
  const [index, setIndex] = useState(0)
  const [showMeaning, setShowMeaning] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [rewards, setRewards] = useState<Reward[]>([])
  const [koban, setKoban] = useState<Pick<
    Outcome,
    'kobanGained' | 'kobanCapped' | 'kobanToday' | 'kobanBefore'
  > | null>(null)
  const [choices] = useState(() => story?.questions.map((question) => shuffle(question.choices)))
  if (!story || !choices) return null

  const panels = story.panels.length
  const total = panels + story.questions.length
  const done = index >= total
  const panel = story.panels[index]
  const question = story.questions[index - panels]
  const nameOf = (who: StoryLine['who']) => (who === 'me' ? t.story.you : t.mascots[who].name)

  const next = () => {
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
          setKoban(outcome)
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

  return (
    <div className={styles.screen} data-meaning={showMeaning || undefined}>
      <div className={styles.top}>
        <button
          type="button"
          className={styles.round}
          aria-label={t.common.close}
          onClick={() => onExit(rewards)}
        >
          <Icon name="close" size={22} strokeWidth={2.6} />
        </button>
        <span className={styles.title}>{story.title}</span>
        <ol
          className={styles.dots}
          aria-label={t.story.progress(Math.min(index + 1, total), total)}
        >
          {Array.from({ length: total }, (_, position) => (
            <li
              key={position}
              data-state={position < index ? 'done' : position === index ? 'now' : 'next'}
            />
          ))}
        </ol>
      </div>

      {panel && (
        <>
          <section key={index} className={styles.panel} aria-label={t.story.panel(index + 1)}>
            <img className={styles.scene} src={sceneUrl(panel.scene)} alt="" />
            <div className={styles.cats} data-count={panel.cats.length}>
              {panel.cats.map((entry) => (
                <div key={entry.who} className={styles.cat}>
                  {entry.who === 'me' ? (
                    <Cat mood={entry.mood} size="100%" label={myName} />
                  ) : (
                    <Cat
                      mascot={entry.who}
                      mood={entry.mood}
                      outfit={isWearable(entry.outfit) ? entry.outfit : undefined}
                      size="100%"
                      label={t.mascots[entry.who].name}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
          <p className={styles.caption}>{panel.caption}</p>
          <ul className={styles.lines}>
            {panel.lines.map((entry, position) => (
              <li
                key={position}
                className={cx(styles.bubble, entry.who === 'me' && styles.bubbleMe)}
              >
                <button
                  type="button"
                  className={exercise.say}
                  aria-label={t.common.listen}
                  onClick={() => audioService.play(entry.jp, { speaker: entry.who })}
                >
                  <Icon name="volume" />
                </button>
                <span className={styles.bubbleText}>
                  <span className={styles.who}>{nameOf(entry.who)}</span>
                  <HintText text={entry.jp} className={styles.jp} />
                  {showMeaning && <span className={styles.meaning}>{entry.meaning}</span>}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {question && (
        <div className={styles.question}>
          <span className={styles.kicker}>{t.story.question}</span>
          <h1 className={styles.prompt}>
            {hasKanji(question.prompt) ? <Jp>{question.prompt}</Jp> : question.prompt}
          </h1>
          <div className={styles.choices}>
            {(choices[index - panels] ?? []).map((choice) => (
              <ChoiceButton key={choice} state={stateOf(choice)} onClick={() => choose(choice)}>
                {hasKanji(choice) ? <Jp>{choice}</Jp> : choice}
              </ChoiceButton>
            ))}
          </div>
        </div>
      )}

      {done && (
        <div className={styles.done}>
          <Cat mood="cheer" size={120} label="" />
          <h1 className={styles.prompt}>{t.story.doneTitle}</h1>
          <p className={styles.caption}>{t.story.score(correct, story.questions.length)}</p>
          {koban && (koban.kobanGained > 0 || koban.kobanCapped) && (
            <KobanDaily
              compact
              gained={koban.kobanGained}
              today={koban.kobanToday}
              before={koban.kobanBefore}
              capped={koban.kobanCapped}
            />
          )}
        </div>
      )}

      <div className={styles.foot}>
        {panel && (
          <button
            type="button"
            className={styles.meaningToggle}
            aria-pressed={showMeaning}
            onClick={() => setShowMeaning(!showMeaning)}
          >
            {showMeaning ? t.story.hideMeaning : t.story.showMeaning}
          </button>
        )}
        {done ? (
          <Button block onClick={() => onExit(rewards)} autoFocus>
            {t.story.back}
          </Button>
        ) : (
          <Button block disabled={Boolean(question) && picked === null} onClick={next}>
            {t.common.continue}
          </Button>
        )}
      </div>
    </div>
  )
}
