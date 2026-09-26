import type { CatStage } from '@/domain/catGrowth'
import type {
  Course,
  ExamContent,
  Item,
  KanaScript,
  KanaTable,
  PlacementContent,
  StrokeData,
  UnitContent,
} from '@/domain/content'
import type { Reason } from '@/domain/focus'
import type { DailyGoal, DayHistory, Stats } from '@/domain/goals'
import type { MascotId } from '@/domain/mascot'
import type { BadgeId, ProgressDoc } from '@/domain/progressModel'
import type { SrsItem } from '@/domain/srs'

export type { ProgressDoc } from '@/domain/progressModel'
export type { Reason } from '@/domain/focus'
export type { MascotId } from '@/domain/mascot'

export type KanaKnowledge = 'none' | 'hiragana' | 'both'
export type Provider = 'google' | 'email'

export type RomajiAid = 'auto' | 'always' | 'never'
export type ThemeMode = 'system' | 'light' | 'dark'

export interface Settings {
  romaji?: RomajiAid
  theme?: ThemeMode
  autoAudio: boolean
  sfx: boolean
  haptics: boolean
  /** Dulu boolean; nilai lama dibaca lewat furiganaMode(). */
  furigana?: RomajiAid
}

export interface Onboarding {
  reason: Reason
  dailyGoal: DailyGoal
  kana: KanaKnowledge
  startUnit: string
  completedAt: number
}

export interface UserDoc {
  displayName: string | null
  provider: Provider | null
  email: string | null
  createdAt: number
  contentVersion: number
  onboarding: Onboarding | null
  /** Kucing yang diadopsi saat pertama kali memulai. Kosong berarti Atum. */
  mascot?: MascotId
  settings: Settings
  stats: Stats & { timezone: string }
  history: Record<string, DayHistory>
  badges: Partial<Record<BadgeId, number>>
}

export interface SrsDoc {
  items: Record<string, SrsItem>
}

export type AuthStatus = 'signedOut' | 'guest' | 'linked'

export interface AuthState {
  status: AuthStatus
  provider: Provider | null
}

export interface DemoState {
  homeStatus: 'normal' | 'test'
}

export interface AppState {
  auth: AuthState
  user: UserDoc | null
  progress: ProgressDoc
  srs: SrsDoc
  demo: DemoState
}

export interface NewItemCount {
  kana: number
  kanji: number
  vocab: number
  pattern: number
}

export interface Outcome {
  xpGained: number
  xpTotal: number
  newItems: NewItemCount
  goal: { done: number; target: number; reachedNow: boolean }
  streak: { current: number; increased: boolean }
  cat: { before: CatStage; after: CatStage }
  badges: BadgeId[]
}

export interface LessonResult {
  unitId: string
  lessonId: string
  sessionsTotal: number
  accuracy: number
  perfect: boolean
  itemIds: string[]
  answers: { itemIds: string[]; correct: boolean }[]
  durationMs: number
}

export interface LessonOutcome extends Outcome {
  sessionsDone: number
  sessionsTotal: number
  lessonCompleted: boolean
  askToSignIn: boolean
}

export interface TestResult {
  unitId: string
  score: number
  passScore: number
  durationMs: number
  answers: { itemIds: string[]; correct: boolean }[]
  /** Tes lompat unit: kalau lulus, butir unit masuk ulangan di level 3. */
  skip?: boolean
}

export interface TestOutcome extends Outcome {
  passed: boolean
  score: number
}

export interface ReviewResult {
  answers: { itemId: string; correct: boolean }[]
  durationMs: number
}

export interface KanaSessionResult {
  newItemIds: string[]
  answers: { itemIds: string[]; correct: boolean }[]
  perfect: boolean
}

export interface PlacementResult {
  startUnit: string
  skippedUnitIds: string[]
  knownScripts: KanaScript[]
  knownKanaIds: string[]
}

export interface ExamResult {
  examId: string
  badge: BadgeId | null
  score: number
  passScore: number
  answers: { itemIds: string[]; correct: boolean }[]
}

export interface ReviewOutcome extends Outcome {
  correct: number
  total: number
  leveledUp: number
}

export interface AuthService {
  startGuest(): void
  signInWithGoogle(): Promise<void>
  signUpWithEmail(name: string, email: string, password: string): Promise<void>
  signInWithEmail(email: string, password: string): Promise<void>
  signOut(): void
}

export interface ProgressService {
  completeOnboarding(data: {
    reason: Reason
    dailyGoal: DailyGoal
    kana: KanaKnowledge
  }): Promise<void>
  applyPlacement(result: PlacementResult): Promise<void>
  completeLesson(result: LessonResult): Promise<LessonOutcome>
  completeUnitTest(result: TestResult): Promise<TestOutcome>
  completeReview(result: ReviewResult): Promise<ReviewOutcome>
  completeKanaSession(result: KanaSessionResult): Promise<Outcome>
  completeStageExam(result: ExamResult): Promise<TestOutcome>
  updateSettings(settings: Partial<Settings>): Promise<void>
  setDailyGoal(goal: DailyGoal): Promise<void>
  setReason(reason: Reason): Promise<void>
  setMascot(mascot: MascotId): Promise<void>
}

export type CueKind = 'correct' | 'wrong' | 'done' | 'celebrate' | 'tap'

export interface AudioService {
  readonly supported: boolean
  /** Getaran hanya tersedia di browser yang mendukung Vibration API (Android, bukan iPhone). */
  readonly hapticsSupported: boolean
  /** Nama suara rekaman untuk kredit, misalnya "VOICEVOX:No.7". Null kalau belum ada rekaman. */
  readonly voiceCredit: string | null
  /** Satu suku kata (huruf tunggal, partikel) tidak diputar: suara VOICEVOX-nya terdengar berdesah. */
  canPlay(text: string): boolean
  play(text: string, options?: { slow?: boolean }): void
  stop(): void
  cue(kind: CueKind): void
}

export interface ContentService {
  getCourse(): Promise<Course>
  getUnit(unitId: string): Promise<UnitContent | null>
  getItems(): Promise<Record<string, Item>>
  getKanaTable(): Promise<KanaTable>
  getPlacement(): Promise<PlacementContent>
  getExam(examId: string): Promise<ExamContent | null>
  getStrokes(): Promise<StrokeData>
}
