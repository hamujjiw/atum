import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import page from '@/components/app/Page.module.css'
import { ComboBadge, ComboPill, ComboPop, NikukyuIcon } from '@/components/player/ComboPop'
import type { PlayerResult } from '@/components/player/LessonPlayer'
import { Button, Cat, Icon, IconButton, Jp, ProgressBar, type IconName } from '@/components/ui'
import { citiesOf } from '@/domain/city'
import { comboTierFor } from '@/domain/combo'
import type { Question } from '@/domain/content'
import { allUnits } from '@/domain/courseView'
import { CAT_MOODS, type CatMood, type CatReaction } from '@/domain/mascot'
import { cx } from '@/lib/cx'
import { CityArrivalScene } from '@/screens/city/CityArrival'
import { AssessmentSummary } from '@/screens/lesson/AssessmentSummary'
import { FingerDone } from '@/screens/lesson/FingerDone'
import { newItemsText, resultStats } from '@/screens/lesson/format'
import { Summary, SummaryButton } from '@/screens/lesson/Summary'
import { UnitPassed } from '@/screens/lesson/UnitPassed'
import { Envelope } from '@/screens/letter/Envelope'
import { SkipCelebration } from '@/screens/placement/SkipCelebration'
import { audioService, progressService } from '@/services'
import { course } from '@/services/local/contentService'
import type { Outcome, TestOutcome } from '@/services/types'
import { t } from '@/strings'
import styles from './DemoAnimations.module.css'

type SceneId =
  | 'session'
  | 'perfect'
  | 'pawStep'
  | 'fingerDone'
  | 'streak'
  | 'badges'
  | 'unitPassed'
  | 'examN5'
  | 'skipStage'
  | 'cityFirst'
  | 'cityReturn'
  | 'storyLetter'

type Tone = 'toneBlue' | 'toneGold' | 'toneStreak' | 'tonePurple' | 'toneGreen'

interface SceneMeta {
  id: SceneId
  icon: IconName
  tone: Tone
}

const SCENES: SceneMeta[] = [
  { id: 'session', icon: 'bolt', tone: 'toneBlue' },
  { id: 'perfect', icon: 'star', tone: 'toneGold' },
  { id: 'pawStep', icon: 'flag', tone: 'toneBlue' },
  { id: 'fingerDone', icon: 'wallet', tone: 'toneGreen' },
  { id: 'streak', icon: 'flame', tone: 'toneStreak' },
  { id: 'badges', icon: 'crown', tone: 'tonePurple' },
  { id: 'unitPassed', icon: 'trophy', tone: 'toneGold' },
  { id: 'examN5', icon: 'seal', tone: 'toneGold' },
  { id: 'skipStage', icon: 'hanger', tone: 'tonePurple' },
  { id: 'cityFirst', icon: 'train', tone: 'toneBlue' },
  { id: 'cityReturn', icon: 'map', tone: 'toneGreen' },
  { id: 'storyLetter', icon: 'mail', tone: 'toneStreak' },
]

const MOCK_OUTCOME: Outcome = {
  xpGained: 15,
  xpTotal: 1240,
  newItems: { kana: 0, kanji: 0, vocab: 3, pattern: 1 },
  goal: { before: 1, done: 2, target: 2, reachedNow: true },
  streak: { current: 7, increased: true },
  badges: ['streak-7', 'langkah-pertama'],
  kobanGained: 12,
  kobanToday: 12,
  kobanBefore: 0,
  kobanCapped: false,
}

const MOCK_TEST_OUTCOME: TestOutcome = {
  ...MOCK_OUTCOME,
  passed: true,
  score: 0.92,
  previousBest: 0.75,
  xpGained: 50,
  kobanGained: 30,
  kobanToday: 15,
  kobanBefore: 5,
  badges: ['siap-n5', 'streak-7'],
}

const MOCK_N5_QUESTIONS: Question[] = [
  {
    id: 'demo-listen-1',
    type: 'L02',
    items: [],
    audioText: 'すみません、えきはどこですか',
    choices: ['Permisi, stasiun di mana?', 'Terima kasih banyak', 'Selamat pagi'],
    answer: 'Permisi, stasiun di mana?',
  },
  {
    id: 'demo-listen-2',
    type: 'L02',
    items: [],
    audioText: 'みずをください',
    choices: ['Minta air', 'Minta teh', 'Berapa harganya?'],
    answer: 'Minta air',
  },
  {
    id: 'demo-read-1',
    type: 'L01',
    items: [],
    prompt: { jp: 'がっこう' },
    choices: ['Sekolah', 'Kantor', 'Rumah'],
    answer: 'Sekolah',
  },
  {
    id: 'demo-read-2',
    type: 'L01',
    items: [],
    prompt: { jp: 'でんしゃ' },
    choices: ['Kereta', 'Sepeda', 'Pesawat'],
    answer: 'Kereta',
  },
  {
    id: 'demo-sent-1',
    type: 'L06',
    items: [],
    prompt: { id: 'Saya pergi ke Fukuoka.' },
    tokens: ['わたしは', 'ふくおかへ', 'いきます'],
  },
]

const MOCK_N5_RESULT: PlayerResult = {
  accuracy: 1,
  perfect: true,
  durationMs: 184000,
  answers: MOCK_N5_QUESTIONS.map((question) => ({
    questionId: question.id,
    itemIds: question.items,
    correct: true,
  })),
}

function LetterStoryPreview({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = useState<'envelope' | 'story'>('envelope')
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    if (mode !== 'envelope') return
    const timer = window.setTimeout(() => setOpening(true), 550)
    return () => window.clearTimeout(timer)
  }, [mode])

  if (mode === 'story') {
    return (
      <Summary
        title={t.story.doneTitle}
        outcome={MOCK_OUTCOME}
        perfect
        stats={[{ label: t.summary.accuracy, value: '3/3', tone: 'acc' }]}
        actions={
          <>
            <Button
              block
              variant="secondary"
              onClick={() => {
                setOpening(false)
                setMode('envelope')
              }}
            >
              {t.animShowcase.envelopeSwitch}
            </Button>
            <SummaryButton onClick={onClose}>{t.animShowcase.close}</SummaryButton>
          </>
        }
      />
    )
  }

  return (
    <div className={cx(styles.letterStage, 'mizutama')}>
      <Envelope
        key={opening ? 'open' : 'float'}
        sender="atum"
        opening={opening}
        float={!opening}
        size={256}
      />
      <div>
        <h2 className={page.title}>{t.letters.from(t.mascots.atum.name)}</h2>
        <p className={page.small}>{t.story.doneTitle}</p>
      </div>
      <div className={styles.letterActions}>
        <Button
          block
          variant="secondary"
          onClick={() => {
            setOpening(false)
            window.setTimeout(() => setOpening(true), 80)
          }}
        >
          {t.animShowcase.envelopeReplay}
        </Button>
        <Button block onClick={() => setMode('story')}>
          {t.animShowcase.storySwitch}
        </Button>
      </div>
    </div>
  )
}

function ActiveScene({ scene, onClose }: { scene: SceneId; onClose: () => void }) {
  const cities = citiesOf(course)
  const fukuoka = cities[0]!
  const units = allUnits(course)
  const firstUnit = units[0]
  const secondUnit = units[1] ?? null

  switch (scene) {
    case 'session':
      return (
        <Summary
          title={t.summary.title}
          subtitle={t.summary.sessionProgress(2, 3)}
          outcome={{ ...MOCK_OUTCOME, badges: [] }}
          learning={{
            label: t.paw01.title,
            kind: 'sessions',
            before: 1,
            done: 2,
            total: 3,
          }}
          stats={resultStats({
            xp: 15,
            accuracy: 0.88,
            durationMs: 142000,
            questions: 12,
          })}
          items={newItemsText(MOCK_OUTCOME.newItems)}
          actions={<SummaryButton onClick={onClose}>{t.animShowcase.close}</SummaryButton>}
        />
      )

    case 'perfect':
      return (
        <Summary
          title={t.summary.perfectTitle}
          subtitle={t.summary.perfectBody}
          outcome={MOCK_OUTCOME}
          perfect
          learning={{
            label: t.paw01.title,
            kind: 'steps',
            before: 2,
            done: 3,
            total: 6,
          }}
          stats={resultStats({
            xp: 20,
            accuracy: 1,
            durationMs: 118000,
            questions: 12,
          })}
          items={newItemsText(MOCK_OUTCOME.newItems)}
          actions={<SummaryButton onClick={onClose}>{t.animShowcase.close}</SummaryButton>}
        />
      )

    case 'pawStep':
      return (
        <Summary
          title={t.summary.perfectTitle}
          outcome={MOCK_OUTCOME}
          perfect
          initialStep="progress"
          learning={{
            label: t.paw01.title,
            kind: 'steps',
            before: 3,
            done: 4,
            total: 6,
          }}
          stats={resultStats({ xp: 15, accuracy: 1, durationMs: 120000, questions: 10 })}
          items={newItemsText(MOCK_OUTCOME.newItems)}
          actions={<SummaryButton onClick={onClose}>{t.animShowcase.close}</SummaryButton>}
        />
      )

    case 'fingerDone':
      return (
        <FingerDone
          unitCode={firstUnit?.code ?? '1'}
          lessonTitle={firstUnit?.lessons[0]?.title ?? t.paw01.title}
          finger={1}
          kobanGained={7}
          kobanToday={12}
          kobanBefore={5}
          kobanCapped={false}
          xp={15}
          onContinue={onClose}
        />
      )

    case 'streak':
      return (
        <Summary
          title={t.summary.title}
          outcome={MOCK_OUTCOME}
          initialStep="streak"
          stats={resultStats({ xp: 15, accuracy: 0.92, durationMs: 130000, questions: 12 })}
          actions={<SummaryButton onClick={onClose}>{t.animShowcase.close}</SummaryButton>}
        />
      )

    case 'badges':
      return (
        <Summary
          title={t.summary.perfectTitle}
          outcome={MOCK_OUTCOME}
          perfect
          initialStep="rewards"
          stats={resultStats({ xp: 20, accuracy: 1, durationMs: 125000, questions: 12 })}
          items={newItemsText(MOCK_OUTCOME.newItems)}
          actions={<SummaryButton onClick={onClose}>{t.animShowcase.close}</SummaryButton>}
        />
      )

    case 'unitPassed':
      return (
        <UnitPassed
          label={t.lessonCard.testTitle}
          title={t.unitPassed.title(firstUnit?.code ?? '1')}
          count={{ label: t.summary.xp, value: 16 }}
          next={secondUnit}
          outcome={MOCK_TEST_OUTCOME}
          nextLabel={t.animShowcase.close}
          canDo={firstUnit?.goal}
          onNext={onClose}
          onMap={onClose}
        />
      )

    case 'examN5':
      return (
        <AssessmentSummary
          label={t.jlpt.exam('N5')}
          title={t.assessment.finished}
          coverage={t.jlpt.exam('N5')}
          outcome={{ ...MOCK_TEST_OUTCOME, score: 1 }}
          result={MOCK_N5_RESULT}
          questions={MOCK_N5_QUESTIONS}
          passScore={0.8}
          gold
          onRetry={onClose}
          onMap={onClose}
        />
      )

    case 'skipStage':
      return <SkipCelebration item="samurai" unit={secondUnit ?? firstUnit} onStart={onClose} />

    case 'cityFirst':
      return (
        <CityArrivalScene city={fukuoka} returning={false} onEnter={onClose} onSkip={onClose} />
      )

    case 'cityReturn':
      return <CityArrivalScene city={fukuoka} returning onEnter={onClose} onSkip={onClose} />

    case 'storyLetter':
      return <LetterStoryPreview onClose={onClose} />
  }
}

/** Layar showcase animasi selesai sesi, ekspresi kucing, lencana JLPT, kombo, & kedatangan kota (khusus mode demo). */
export function DemoAnimations() {
  const navigate = useNavigate()
  const [mood, setMood] = useState<CatMood>('cheer')
  const [reaction, setReaction] = useState<{ kind: CatReaction | null; key: number }>({
    kind: null,
    key: 0,
  })
  const [combo, setCombo] = useState<{ page: number; key: number } | null>(null)
  const [simStreak, setSimStreak] = useState(3)
  const [simBurst, setSimBurst] = useState<{ count: number; key: number } | null>(null)
  const [active, setActive] = useState<{ id: SceneId; key: number } | null>(null)
  const [dark, setDark] = useState(
    () =>
      document.documentElement.dataset.theme === 'dark' ||
      (!document.documentElement.dataset.theme &&
        window.matchMedia('(prefers-color-scheme: dark)').matches),
  )

  const closeCombo = useCallback(() => setCombo(null), [])
  const closeScene = useCallback(() => setActive(null), [])

  const simTier = comboTierFor(simStreak)
  const simProgress = Math.min(1, Math.max(0.18, (simStreak % 12 || 12) / 12))

  const stepCombo = () => {
    const next = simStreak + 1
    setSimStreak(next)
    if (next === 5 || next === 10) {
      setSimBurst(null)
      setCombo({ page: next, key: Date.now() })
      return
    }
    audioService.cue('correct')
    if (next >= 2) {
      setSimBurst({ count: next, key: Date.now() })
    }
  }

  const resetCombo = () => {
    setSimStreak(0)
    setSimBurst(null)
  }

  const toggleTheme = () => {
    const next = !dark
    setDark(next)
    document.documentElement.dataset.theme = next ? 'dark' : 'light'
    void progressService.updateSettings({ theme: next ? 'dark' : 'light' }).catch(() => undefined)
  }

  return (
    <main className={styles.screen} data-demo-showcase="true">
      <header className={styles.head}>
        <IconButton icon="chevronLeft" label={t.common.back} onClick={() => navigate(-1)} />
        <h1 className={styles.headTitle}>{t.animShowcase.title}</h1>
        <span className={styles.chip}>{t.animShowcase.chip}</span>
        <button type="button" className={styles.themeBtn} onClick={toggleTheme}>
          {dark ? t.settings.themeModes.dark : t.settings.themeModes.light}
        </button>
      </header>

      <p className={page.small}>{t.animShowcase.body}</p>

      <section className={styles.card} aria-labelledby="demo-cat-title">
        <div className={styles.cardHead}>
          <h2 id="demo-cat-title" className={styles.cardTitle}>
            {t.animShowcase.catTitle}
          </h2>
          <p className={page.small}>{t.animShowcase.catBody}</p>
        </div>
        <div className={cx(styles.catStage, 'mizutama')}>
          <Cat
            key={`${mood}-${reaction.key}`}
            mood={mood}
            reaction={reaction.kind ?? undefined}
            size={156}
            label=""
          />
        </div>
        <div className={styles.catRow} role="group" aria-label={t.catLab.mood}>
          {CAT_MOODS.map((item) => (
            <button
              key={item}
              type="button"
              className={styles.pill}
              aria-pressed={mood === item && reaction.kind === null}
              onClick={() => {
                setMood(item)
                setReaction((prev) => ({ kind: null, key: prev.key + 1 }))
              }}
            >
              {t.catLab.moods[item]}
            </button>
          ))}
        </div>
        <div className={styles.catRow}>
          {(['correct', 'wrong', 'combo'] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              className={styles.pill}
              aria-pressed={reaction.kind === kind}
              onClick={() => setReaction((prev) => ({ kind, key: prev.key + 1 }))}
            >
              {t.animShowcase.reactions[kind]}
            </button>
          ))}
        </div>
      </section>

      <section className={styles.card} aria-labelledby="demo-combo-title">
        <div className={styles.cardHead}>
          <h2 id="demo-combo-title" className={styles.cardTitle}>
            {t.animShowcase.comboTitle}
          </h2>
          <p className={page.small}>{t.animShowcase.comboBody}</p>
        </div>

        <div className={cx(styles.comboSandbox, 'mizutama')}>
          <div className={styles.comboSandboxMeta}>
            <span className={styles.comboBarCaption}>{t.animShowcase.comboBarPreview}</span>
            <span className={styles.comboTierChip} data-tier={simTier ?? 0}>
              <NikukyuIcon size={12} />
              {simTier === 1
                ? t.animShowcase.comboTierNames.t1
                : simTier === 2
                  ? t.animShowcase.comboTierNames.t2
                  : simTier === 3
                    ? t.animShowcase.comboTierNames.t3
                    : t.animShowcase.comboTierNames.idle}
            </span>
          </div>

          <div className={styles.comboBarStage}>
            <ProgressBar
              value={simStreak === 0 ? 0.08 : simProgress}
              label={t.lesson.progressLabel}
              tone={simStreak >= 5 ? 'gold' : 'success'}
              flash={simStreak}
            />
            {simStreak >= 2 && (
              <ComboPill key={simStreak} count={simStreak} atPercent={simProgress * 100} />
            )}
          </div>

          <div className={styles.comboPreviewWell} aria-hidden="true">
            {simStreak >= 2 ? (
              <ComboBadge key={`preview-${simStreak}-${simBurst?.key ?? 0}`} count={simStreak} />
            ) : (
              <span className={styles.comboIdleHint}>
                {t.animShowcase.comboStepBtn} → 2×, 5×, 10×
              </span>
            )}
          </div>
        </div>

        <div className={styles.comboStepRow}>
          <Button onClick={stepCombo}>{t.animShowcase.comboStepBtn}</Button>
          <Button variant="ghost" disabled={simStreak === 0} onClick={resetCombo}>
            {t.animShowcase.comboResetBtn}
          </Button>
        </div>

        <div className={styles.comboGrid}>
          {([3, 5, 10] as const).map((count) => (
            <Button
              key={count}
              variant="secondary"
              onClick={() => {
                setSimStreak(count)
                setSimBurst(null)
                setCombo({ page: count, key: Date.now() })
              }}
            >
              {t.animShowcase.comboPopTrigger(count)}
            </Button>
          ))}
        </div>
      </section>

      <section className={styles.card} aria-labelledby="demo-jlpt-title">
        <div className={styles.cardHead}>
          <h2 id="demo-jlpt-title" className={styles.cardTitle}>
            {t.animShowcase.jlptTitle}
          </h2>
          <p className={page.small}>{t.animShowcase.jlptBody}</p>
        </div>
        <div className={styles.jlptRow}>
          <span className={styles.jlptBadge}>
            <Icon name="star" size={16} />
            {t.animShowcase.jlptBadge}
          </span>
          <div className={styles.jlptCard}>
            <span>{t.animShowcase.jlptJourney}</span>
            <Jp>福岡 · N5</Jp>
          </div>
        </div>
      </section>

      <section aria-labelledby="demo-scenes-title" className={styles.sceneGrid}>
        <div className={styles.cardHead}>
          <h2 id="demo-scenes-title" className={styles.cardTitle}>
            {t.animShowcase.scenesTitle}
          </h2>
          <p className={page.small}>{t.animShowcase.scenesBody}</p>
        </div>
        {SCENES.map(({ id, icon, tone }) => (
          <button
            key={id}
            type="button"
            className={styles.sceneCard}
            data-scene-trigger={id}
            onClick={() => setActive({ id, key: 1 })}
          >
            <span className={cx(styles.sceneIcon, styles[tone])}>
              <Icon name={icon} size={22} />
            </span>
            <span className={styles.sceneText}>
              <span className={styles.sceneName}>{t.animShowcase.scenes[id].title}</span>
              <span className={styles.sceneDetail}>{t.animShowcase.scenes[id].detail}</span>
            </span>
            <span className={styles.sceneAction}>{t.animShowcase.openScene}</span>
          </button>
        ))}
      </section>

      {combo && <ComboPop key={combo.key} page={combo.page} onDone={closeCombo} />}

      {active && (
        <div
          className={styles.overlay}
          role="dialog"
          aria-modal="true"
          aria-label={t.animShowcase.scenes[active.id].title}
        >
          <div className={styles.toolbar}>
            <button
              type="button"
              className={styles.toolBtn}
              onClick={() => setActive((prev) => (prev ? { ...prev, key: prev.key + 1 } : null))}
            >
              <Icon name="review" size={16} />
              {t.animShowcase.replay}
            </button>
            <button
              type="button"
              className={cx(styles.toolBtn, styles.toolBtnSecondary)}
              onClick={toggleTheme}
            >
              {dark ? t.settings.themeModes.dark : t.settings.themeModes.light}
            </button>
            <button
              type="button"
              className={cx(styles.toolBtn, styles.toolBtnSecondary)}
              aria-label={t.animShowcase.close}
              onClick={closeScene}
            >
              <Icon name="close" size={16} />
              {t.common.close}
            </button>
          </div>
          <div key={`${active.id}-${active.key}`} className={styles.overlayStage}>
            <ActiveScene scene={active.id} onClose={closeScene} />
          </div>
        </div>
      )}
    </main>
  )
}
