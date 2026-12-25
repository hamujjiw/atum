import type { Outcome } from '@/services/types'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { BootSplash } from '@/app/BootSplash'
import type { Reward } from '@/components/app/RewardFly'
import { HintText } from '@/components/exercises/HintText'
import { ListenButton } from '@/components/exercises/ListenButton'
import { FeedbackPanel } from '@/components/player/FeedbackPanel'
import {
  Button,
  Cat,
  ChoiceButton,
  Icon,
  IconButton,
  Jp,
  ProgressBar,
  type ChoiceState,
} from '@/components/ui'
import { isJapaneseChoice } from '@/domain/exerciseAudio'
import { isWearable } from '@/domain/outfit'
import { shuffle } from '@/domain/shuffle'
import { unitDone } from '@/domain/pawMap'
import type { ProgressDoc } from '@/domain/progressModel'
import { storyKey, type StoryLine } from '@/domain/story'
import { useOwnedProgress } from '@/hooks/useAccess'
import { useAdmin } from '@/hooks/useAdmin'
import { useAdminPending } from '@/hooks/useAdminPending'
import { useAppState } from '@/hooks/useAppState'
import { useCatName } from '@/hooks/useMascot'
import { useSpeaking } from '@/hooks/useSpeaking'
import { cx } from '@/lib/cx'
import { audioService, progressService } from '@/services'
import { course, storyOf } from '@/services/local/contentService'
import { t } from '@/strings'
import { sceneUrl } from '../chat/scenes'
import { LoadFailed, Loading } from '../lesson/NotReady'
import { Summary, SummaryButton } from '../lesson/Summary'
import styles from './Story.module.css'

/** Terbuka sesudah unitnya selesai; cerita yang sudah pernah dibaca tetap terbuka. */
const isStoryOpen = (progress: ProgressDoc, unitId: string) =>
  unitDone(course, progress, unitId) || progress.lessons[storyKey(unitId)] !== undefined

/** Cerita bergambar unit (tugas 22): panel bergambar, lalu 2-3 pertanyaan pemahaman. */
export function StoryRoute() {
  const { unitId = '' } = useParams()
  const navigate = useNavigate()
  const owned = useOwnedProgress()
  const admin = useAdmin()
  const story = storyOf(unitId)
  // Paket yang habis saat cerita dibaca baru berlaku di cerita berikutnya.
  const [kept] = useState(() => (isStoryOpen(owned, unitId) ? unitId : null))
  const passed = kept === unitId || isStoryOpen(owned, unitId)
  if (useAdminPending(Boolean(story) && !passed && !admin)) return <BootSplash overlay />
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
  const { user, progress } = useAppState()
  const autoAudio = user?.settings.autoAudio ?? true
  const [music, setMusic] = useState(user?.settings.music !== false)
  const speaking = useSpeaking()
  const [previousAccuracy] = useState(() => progress.lessons[storyKey(unitId)]?.bestAccuracy ?? 0)
  const myName = useCatName()
  const [index, setIndex] = useState(0)
  const [lineIndex, setLineIndex] = useState(0)
  const [showMeaning, setShowMeaning] = useState(false)
  const [picked, setPicked] = useState<string | null>(null)
  const [correct, setCorrect] = useState(0)
  const [rewards, setRewards] = useState<Reward[]>([])
  const [outcome, setOutcome] = useState<Outcome | null>(null)
  const [failed, setFailed] = useState(false)
  const completing = useRef(false)
  const [choices] = useState(() => story?.questions.map((question) => shuffle(question.choices)))

  const panels = story?.panels.length ?? 0
  const total = panels + (story?.questions.length ?? 0)
  const done = story !== undefined && index >= total
  const panel = story?.panels[index]
  const line = panel?.lines[lineIndex]

  // Putar otomatis dialog tiap panel/baris saat `autoAudio` menyala, dan hentikan saat berganti.
  useEffect(() => {
    if (panel && line && autoAudio) {
      audioService.play(line.jp, { speaker: line.who })
    }
    return () => audioService.stop()
  }, [index, lineIndex, panel, line, autoAudio])

  // Musik jazz pelan selama membaca cerita, berhenti saat ringkasan atau keluar.
  useEffect(() => {
    if (!story || done) {
      audioService.stopMusic()
      return
    }
    audioService.startMusic()
    return () => audioService.stopMusic()
  }, [story, done])

  useEffect(() => {
    if (!story) return
    audioService.preload(
      story.panels.flatMap((entry) =>
        entry.lines.map((item) => ({ text: item.jp, speaker: item.who })),
      ),
    )
  }, [story])

  if (!story || !choices) return null

  const question = story.questions[index - panels]
  const nameOf = (who: StoryLine['who']) => (who === 'me' ? t.story.you : t.mascots[who].name)

  const leave = (nextRewards?: Reward[]) => {
    audioService.stopMusic()
    onExit(nextRewards)
  }

  const toggleMusic = () => {
    const on = !music
    setMusic(on)
    void progressService.updateSettings({ music: on }).then(() => {
      if (on) audioService.startMusic()
      else audioService.stopMusic()
    })
  }

  const submitStory = () => {
    if (completing.current) return
    completing.current = true
    setFailed(false)
    void progressService
      .completeStory({ unitId, correct, total: story.questions.length })
      .then((nextOutcome) => {
        const earned: Reward[] = []
        if (nextOutcome.streak.increased) earned.push({ kind: 'streak', amount: 1 })
        setRewards(earned)
        setOutcome(nextOutcome)
      })
      .catch(() => {
        completing.current = false
        setFailed(true)
      })
  }

  const next = () => {
    if (panel && lineIndex + 1 < panel.lines.length) {
      setLineIndex(lineIndex + 1)
      setShowMeaning(false)
      return
    }
    if (index >= total) return
    setLineIndex(0)
    setPicked(null)
    setShowMeaning(false)
    if (index + 1 === total) {
      audioService.stopMusic()
      audioService.cue('done')
      submitStory()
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
    if (failed) return <LoadFailed onRetry={submitStory} back="/belajar" />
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
        actions={<SummaryButton onClick={() => leave(rewards)}>{t.story.back}</SummaryButton>}
      />
    )
  }

  return (
    <main className={styles.screen}>
      <div className={styles.top}>
        <IconButton icon="close" label={t.common.close} onClick={() => leave(rewards)} />
        <span className={styles.title}>{story.title}</span>
        <div className={styles.topRight}>
          <span className={styles.count}>
            {Math.min(index + 1, total)}/{total}
          </span>
          <button
            type="button"
            className={styles.musicBtn}
            aria-pressed={music}
            aria-label={music ? t.chat.musicOff : t.chat.musicOn}
            onClick={toggleMusic}
          >
            <Icon name={music ? 'music' : 'musicOff'} size={20} strokeWidth={2.2} />
          </button>
        </div>
      </div>
      <div className={styles.progress}>
        <ProgressBar
          value={Math.min(index + 1, total) / Math.max(1, total)}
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
                const isTalking = speaking && line?.who === entry.who
                return (
                  <div key={entry.who} className={styles.cat} data-facing={facing}>
                    {entry.outfit === 'koper' && (
                      <img className={styles.suitcase} src={sceneUrl('koper')} alt="" />
                    )}
                    {entry.who === 'me' ? (
                      <Cat
                        mood={entry.mood}
                        facing={facing}
                        talking={isTalking}
                        outfit={isWearable(entry.outfit) ? entry.outfit : undefined}
                        size="100%"
                        label={myName}
                      />
                    ) : (
                      <Cat
                        mascot={entry.who}
                        mood={entry.mood}
                        facing={facing}
                        talking={isTalking}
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
                <span className={styles.speakerMeta}>
                  <span>{nameOf(line.who)}</span>
                  <span
                    className={styles.dialogueCount}
                    aria-label={t.story.dialogue(lineIndex + 1, panel.lines.length)}
                  >
                    {lineIndex + 1}/{panel.lines.length}
                  </span>
                </span>
                <button
                  type="button"
                  className={styles.meaningToggle}
                  aria-pressed={showMeaning}
                  onClick={() => setShowMeaning((open) => !open)}
                >
                  <Icon name={showMeaning ? 'eyeOff' : 'eye'} size={16} strokeWidth={2.2} />
                  <span>{showMeaning ? t.story.hideMeaning : t.story.showMeaning}</span>
                </button>
              </div>
              <div className={styles.bubble} data-side={line.who === 'me' ? 'me' : 'them'}>
                <div className={styles.bubbleRow}>
                  <ListenButton text={line.jp} options={{ speaker: line.who }} />
                  <HintText text={line.jp} className={styles.jp} />
                </div>
                {showMeaning && <p className={styles.meaning}>{line.meaning}</p>}
              </div>
            </div>
          )}
        </div>
      )}

      {question && (
        <div className={styles.question}>
          <Cat
            mood={picked === null ? 'idle' : picked === question.answer ? 'happy' : 'sad'}
            size={88}
            label=""
          />
          <span className={styles.kicker}>{t.story.question}</span>
          <h1 className={styles.prompt}>
            {isJapaneseChoice(question.prompt) ? <Jp>{question.prompt}</Jp> : question.prompt}
          </h1>
          <div className={styles.choices}>
            {(choices[index - panels] ?? []).map((choice) => (
              <ChoiceButton
                key={choice}
                state={stateOf(choice)}
                className={
                  !isJapaneseChoice(choice) && choice.length > 44 ? styles.choiceLong : undefined
                }
                onClick={() => choose(choice)}
              >
                {isJapaneseChoice(choice) ? <Jp>{choice}</Jp> : choice}
              </ChoiceButton>
            ))}
          </div>
        </div>
      )}

      <div className={styles.dock}>
        <div
          className={cx(
            styles.foot,
            Boolean(question) && styles.footQuiz,
            Boolean(question && picked !== null) && styles.footHeld,
          )}
          aria-hidden={Boolean(question && picked !== null) || undefined}
        >
          <Button block disabled={Boolean(question) && picked === null} onClick={next}>
            {t.common.continue}
          </Button>
        </div>
        {question && picked !== null && (
          <FeedbackPanel
            inline
            compact
            correct={picked === question.answer}
            title={picked === question.answer ? t.chat.exact : t.feedback.wrong}
            onContinue={next}
          />
        )}
      </div>
    </main>
  )
}
