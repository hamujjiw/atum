import type { CafeAttempt } from '@/domain/cafe'
import type {
  Course,
  ExamContent,
  Item,
  KanaScript,
  KanaTable,
  KanaHint,
  KanjiHint,
  StrokeData,
  UnitContent,
} from '@/domain/content'
import type { Reason } from '@/domain/focus'
import type { DailyGoal, DayHistory, Stats } from '@/domain/goals'
import type { ChatScript } from '@/domain/chat'
import type { LetterScript } from '@/domain/letters'
import type { KanaGroupId, KanaQuestion } from '@/domain/kanaGate'
import type { CatLook } from '@/domain/catLook'
import type {
  JftSample,
  JftSimulation,
  SimulationContent,
  SimulationLevel,
} from '@/domain/examMode'
import type { LatsolContent, LatsolLevel, LatsolType } from '@/domain/latsol'
import type { ExamAttempt } from '@/domain/progressModel'
import type { MascotId } from '@/domain/mascot'
import type { VoiceSpeaker } from '@/domain/voice'
import type { BuyResult, Closet } from '@/domain/closet'
import type { SetId } from '@/domain/costume'
import type { SeasonalEventId } from '@/domain/seasonalEvent'
import type { BadgeId, ProgressDoc } from '@/domain/progressModel'
import type { SavedFrom, SrsItem } from '@/domain/srs'
import type { ReportKind } from '@/domain/questionReport'
import type { FeedPromptState } from '@/domain/feedAtum'
import type { FeedbackAskState } from '@/domain/feedback'
import type { PollAnswer } from '@/domain/poll'

export type { ProgressDoc } from '@/domain/progressModel'
export type { Reason } from '@/domain/focus'
export type { MascotId } from '@/domain/mascot'
export type { BuyResult, Closet } from '@/domain/closet'
export type { MilestoneStep, MilestoneStepKey, SupportMilestone } from '@/domain/supportMilestone'

export type KanaKnowledge = 'none' | 'hiragana' | 'both'
export type Provider = 'google' | 'email'

/** Nyala ('always') atau Mati ('never'). Nilai lama 'auto' dan true dibaca Nyala (`aidOn`). */
export type RomajiAid = 'always' | 'never'
type LegacyAid = RomajiAid | 'auto' | boolean
export type ThemeMode = 'system' | 'light' | 'dark'

/** Sumber suara bahasa Jepang: rekaman atum (Azure, bawaan) atau suara bawaan perangkat. */
export type VoiceSource = 'device' | 'recorded'

export interface Settings {
  /** Jadwal ajakan Feed Atum, tersinkron bersama pengaturan. Bukan bukti pembayaran. */
  feedPrompt?: FeedPromptState
  /** Hari-hari atum dibuka dan kapan ajakan saran ditampilkan (sekali). Tersinkron bersama pengaturan. */
  feedbackAsk?: FeedbackAskState
  romaji?: LegacyAid
  /** Pemberitahuan bahwa romaji berhenti di kalimat (setelah kana tamat) sudah ditampilkan. */
  romajiNotice?: boolean
  theme?: ThemeMode
  /** Bawaan: suara perangkat, rekaman hanya dipakai kalau perangkat tidak punya suara Jepang. */
  voice?: VoiceSource
  autoAudio: boolean
  sfx: boolean
  haptics: boolean
  /** Musik latar di obrolan kucing. Kosong berarti menyala. */
  music?: boolean
  /** Furigana kana di atas kanji saat romaji mati. Dulu boolean atau 'auto'; dibaca lewat `aidOn`. */
  furigana?: LegacyAid
  /** Id kota yang sudah dikunjungi, untuk cap stasiun. Ada di pengaturan supaya ikut tersinkron tanpa migrasi. */
  arrivals?: string[]
  /** Kota yang sedang dibuka di peta Belajar. */
  city?: string
  /** Waktu tes tiket terakhir gagal per kota tujuan, untuk jeda 24 jam. */
  ticketFailedAt?: Record<string, number>
  /** Warna bulu dan mata kucingmu, dan namanya. Ada di pengaturan supaya ikut tersinkron tanpa migrasi. */
  look?: CatLook
  catName?: string
  /** Kucing sudah diadopsi walau onboarding kosong (sesudah reset rilis N5), jadi layar kenalan tidak diulang. */
  adopted?: boolean
  /** Waktu progres di-reset untuk rilis N5; pemberitahuan tampil sekali lalu kolom ini dihapus. */
  resetNotice?: number
  /** Tur pengenalan fitur di /belajar sudah selesai atau dilewati. */
  tourSeen?: boolean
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
  /** Barang yang dimiliki dan dipakai, koban yang dibelanjakan, dan koban bonus. Kosong berarti belum dimigrasi. */
  closet?: Closet
  settings: Settings
  stats: Stats & { timezone: string }
  history: Record<string, DayHistory>
  badges: Partial<Record<BadgeId, number>>
}

export interface SrsDoc {
  items: Record<string, SrsItem>
  /** Progres tab Kata, terpisah dari butir pelajaran (id butir kata `vocab:...`). */
  words?: Record<string, SrsItem>
  /** Hafalan per pasangan kanji dan kata di tab Huruf (`kanjiword:学校`), terpisah dari butir kanji. */
  kanji?: Record<string, SrsItem>
}

type AuthStatus = 'signedOut' | 'guest' | 'linked'

export interface AuthState {
  status: AuthStatus
  provider: Provider | null
  /** Id akun di server. Kosong untuk tamu, akun simulasi, dan preset demo; progres hanya disinkronkan kalau terisi. */
  uid?: string
  /** Akun admin (tabel admins di Supabase): semua isi terbuka dan menu demo tampil. */
  admin?: boolean
}

export interface DemoState {
  homeStatus: 'normal' | 'test'
  /** Data berasal dari preset demo (bukan hak admin): mencegahnya digabung ke akun asli saat kembali. */
  preset?: boolean
  /** Preset dipasang admin: menu admin tetap tampil dan ada tombol kembali ke akun. Datanya tidak pernah dikirim. */
  admin?: boolean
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

export interface EventOutcome {
  eventId: SeasonalEventId
  gained: number
  points: number
  target: number
  unlockedSet?: SetId
}

export interface Outcome {
  xpGained: number
  xpTotal: number
  newItems: NewItemCount
  goal: { before: number; done: number; target: number; reachedNow: boolean }
  streak: { current: number; increased: boolean }
  badges: BadgeId[]
  /** Koban yang benar-benar didapat dari kegiatan ini, setelah dipotong batas harian. */
  kobanGained: number
  /** Ada koban harian yang terpotong batas, jadi kalimat "koban harian sudah penuh" tampil. */
  kobanCapped: boolean
  /** Total koban harian hari ini sesudah kegiatan ini, semua sumber. */
  kobanToday: number
  /** Total koban harian sebelum kegiatan ini. */
  kobanBefore: number
  /** Progres event musiman bila kegiatan ini menambah poin atau membuka set hadiah. */
  event?: EventOutcome
}

export interface LessonResult {
  unitId: string
  lessonId: string
  sessionsTotal: number
  cafePrepared?: boolean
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
  /** XP dari semua sesi pelajaran ini di putaran yang sedang berjalan, termasuk sesi ini. */
  lessonXp: number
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
  /** Best recorded score before this attempt; absent on the first attempt. */
  previousBest?: number
}

export interface ReviewResult {
  answers: { itemId: string; correct: boolean }[]
  durationMs: number
  /** Tantangan kilat memakai jalur yang sama tapi tidak memberi koban Ulangan. */
  noKoban?: boolean
}

export interface KanaSessionResult {
  script?: KanaScript | 'kanji'
  newItemIds: string[]
  answers: { itemIds: string[]; correct: boolean; production?: boolean }[]
  perfect: boolean
}

export interface PlacementResult {
  startUnit: string
  skippedUnitIds: string[]
  knownScripts: KanaScript[]
  knownKanaIds: string[]
}

/** Hasil tes Belajar di rumah per Paw. */
export interface HomeCheckResult {
  paws: { pawId: string; correct: number; total: number; passed: boolean }[]
  answers: { itemIds: string[]; correct: boolean }[]
}

export interface ExamResult {
  examId: string
  badge: BadgeId | null
  score: number
  passScore: number
  answers: { itemIds: string[]; correct: boolean }[]
  /** Kelulusan yang sudah dihitung dengan aturan ujiannya (ujian kota juga memeriksa tiap fase). */
  passed?: boolean
  /** Percobaan bermode ujian, masuk riwayat unit ujian itu (dipakai untuk jeda 24 jam setelah gagal). */
  attempt?: ExamAttempt
}

/** Tes lompat tahap: lulus berarti semua unit dan ujian tahap yang dilewati dianggap selesai. */
export interface StageSkipResult {
  unitIds: string[]
  examIds: string[]
  badges: BadgeId[]
  score: number
  passScore: number
  answers: { itemIds: string[]; correct: boolean }[]
}

/** Tes tiket ke kota berikutnya: lulus membuka kota itu, gagal memulai jeda 24 jam. */
export interface TicketResult {
  city: string
  score: number
  passScore: number
  answers: { itemIds: string[]; correct: boolean }[]
}

/** Surat selesai: `readMs` waktu baca bersih (null kalau tidak diukur), `chars` panjang surat. */
export interface LetterResult {
  letterId: string
  correct: number
  total: number
  readMs: number | null
  chars: number
}

/** Obrolan dengan kucing lain (`/ngobrol`): jawabannya dicatat ke SRS seperti sesi pelajaran. */
export interface ChatResult {
  /** Unit yang obrolannya selesai, dicatat di `progress.lessons['ngobrol-<unit>']`. */
  unitId: string
  answers: { itemIds: string[]; correct: boolean }[]
  accuracy: number
  perfect: boolean
}

export interface ReviewOutcome extends Outcome {
  correct: number
  total: number
  leveledUp: number
}

export interface FlashResult {
  answers: { itemId: string; correct: boolean }[]
  score: number
  /** Kunci penyimpanan rekor di `progress.lessons` (bawaan `'kilat'`). */
  key?: string
}

export interface FlashOutcome extends ReviewOutcome {
  /** Skor terbaik sebelum tantangan ini. */
  previousBest: number
  record: boolean
}

export type AuthError =
  | 'wrongPassword'
  | 'notConfirmed'
  | 'emailTaken'
  | 'invalidEmail'
  | 'weakPassword'
  | 'rateLimited'
  | 'cancelled'
  /** Tautan email dibuka di browser lain: emailnya sudah terkonfirmasi, tinggal masuk lagi. */
  | 'signInAgain'
  /** Tautan atur ulang kata sandi sudah kedaluwarsa atau dibuka tanpa sesi. */
  | 'linkExpired'
  /** Tautan konfirmasi atau ganti email sudah terpakai (mis. terbuka dua kali) atau kedaluwarsa. */
  | 'linkUsed'
  /** Kata sandi baru sama dengan yang lama. */
  | 'samePassword'
  /** Pengiriman email sedang penuh atau bermasalah; sarankan masuk dengan Google. */
  | 'emailUnavailable'
  | 'network'
  | 'unknown'

export type AuthResult =
  | { status: 'ok'; redirecting?: true }
  /** Akun email baru aktif setelah tautan di emailnya dibuka. */
  | { status: 'confirmEmail' }
  | { status: 'error'; error: AuthError }

/** Angka agregat untuk admin dari fungsi `admin_retention` di server. Tanpa data pribadi. */
export interface RetentionReport {
  generated: string
  accounts: number
  signups: { day: string; count: number }[]
  retention: Record<'d1' | 'd7' | 'd30', { eligible: number; returned: number }>
  dau: number
  wau: number
  mau: number
  stopped: number
  stoppedAt: { lesson: string; count: number }[]
}

export interface AuthService {
  /** true kalau akun dan progres tersimpan di server; false untuk akun simulasi di perangkat. */
  readonly cloud: boolean
  /** true hanya di app iOS saat Sign in with Apple dinyalakan lewat penanda lingkungan. */
  readonly appleSignInReady?: boolean
  startGuest(): void
  /** Di web memindahkan halaman ke Google (`redirecting: true`); di app mobile menukar ID token langsung. */
  signInWithGoogle(returnTo: string): Promise<AuthResult>
  /** Sign in with Apple native di iOS (siap di balik penanda sampai akun Apple aktif). */
  signInWithApple?(): Promise<AuthResult>
  /** Tautan konfirmasi di email kembali ke `returnTo` lewat /masuk/lanjut. */
  signUpWithEmail(
    name: string,
    email: string,
    password: string,
    returnTo: string,
  ): Promise<AuthResult>
  signInWithEmail(email: string, password: string): Promise<AuthResult>
  /** Dipanggil /masuk/lanjut setelah kembali dari Google atau dari tautan di email. */
  completeSignIn(): Promise<AuthResult>
  /**
   * Mengirim tautan atur ulang kata sandi. Hasilnya sama untuk email terdaftar atau tidak, supaya tidak bisa
   * dipakai menebak akun; yang berbeda hanya gangguan jaringan dan batas kirim.
   */
  requestPasswordReset(email: string): Promise<AuthResult>
  /** Dipanggil /masuk/sandi-baru setelah membuka tautan atur ulang: menyimpan sandi baru lalu masuk. */
  setNewPassword(password: string): Promise<AuthResult>
  /** Mengirim tautan konfirmasi ganti email (`updateUser({ email })`) untuk akun email. */
  requestEmailChange(email: string): Promise<AuthResult>
  signOut(): Promise<void>
  /** Menghapus akun beserta semua progresnya di server, lalu keluar. */
  deleteAccount(): Promise<AuthResult>
  /** Angka retensi untuk admin; null kalau tidak tersedia (akun simulasi, bukan admin, atau fungsi belum dipasang). */
  adminReport(): Promise<RetentionReport | null>
  /** true bila kuota harian pendaftaran email masih terbuka (fail-open saat offline, galat, atau mode lokal). */
  emailSignupOpen(): Promise<boolean>
}

export interface QuestionReport {
  questionId: string
  /** Teks pendek soal, lihat describeQuestion. */
  questionText: string
  /** Alamat halaman saat melapor, mis. /pelajaran/u1-l2?sesi=2. */
  context: string
  kind: ReportKind
  note: string
}

export type ReportResult = 'ok' | 'needsAccount' | 'failed'

export interface FeedbackItem {
  id: string
  createdAt: string
  locale: string
  hasAccount: boolean
  appVersion: string
  note: string
}

export interface FeedbackPage {
  items: FeedbackItem[]
  hasMore: boolean
}

/** Polling sekali isi untuk akun yang masuk (keputusan pemilik, 20 Desember 2026). */
export interface PollService {
  /** Jawaban dikirim ke Supabase; tanpa itu (dev, pratinjau) akun simulasi dipakai. */
  readonly cloud: boolean
  /** Polling buka dan akun ini belum menjawab (jam server). */
  pending(account: string): Promise<boolean>
  /** Mengirim jawaban dan memberi koban hadiah bila baru diterima; gagal disimpan di perangkat dan dicoba lagi lewat `retry`, `closed` bila polling sudah tutup. */
  submit(
    account: string,
    answer: PollAnswer,
  ): Promise<{ status: 'ok' | 'closed' | 'failed'; reward: number }>
  /** Mengirim ulang jawaban yang tertunda; mengembalikan koban hadiah yang didapat (sekali per akun). */
  retry(account: string): Promise<number>
  /** Sudah menjawab dari perangkat ini. */
  answered(account: string): boolean
}

export interface ReportService {
  /** Mengirim laporan soal. Hanya pengguna yang masuk ke akun yang bisa melapor. */
  send(report: QuestionReport): Promise<ReportResult>
  /** Mengirim saran dan kritik dari Pengaturan; tamu juga boleh, tanpa identitas. */
  feedback(note: string): Promise<'ok' | 'failed'>
  /** Membaca daftar saran terbaru (khusus admin). Null bila gagal atau tidak punya izin. */
  listFeedback(page: number, pageSize?: number): Promise<FeedbackPage | null>
  /** Mencatat unduhan PDF Buku Paw secara senyap untuk statistik admin. */
  recordBukuPawDownload(pawId: string): Promise<void>
}

export interface ProgressService {
  recordKanaAttempt(
    groups: readonly KanaGroupId[],
    answers: readonly string[],
    options?: { verification?: boolean; questions?: readonly KanaQuestion[] },
  ): KanaGroupId[]
  /** Pelajaran "Huruf bertitik" selesai (aturan ゛ ゜, sebelum tes kana). */
  completeMarksLesson(): void
  chooseKanaStart(): void
  /** Mencatat bahwa kota ini sudah dikunjungi. */
  markArrival(city: string): Promise<void>
  completeOnboarding(data: {
    reason: Reason
    dailyGoal: DailyGoal
    kana: KanaKnowledge
  }): Promise<void>
  applyPlacement(result: PlacementResult): Promise<void>
  completeLesson(result: LessonResult): Promise<LessonOutcome>
  completeUnitTest(result: TestResult): Promise<TestOutcome>
  completeReview(result: ReviewResult): Promise<ReviewOutcome>
  /** Cerita bergambar selesai dibaca: dicatat di `progress.lessons['cerita-<unit>']`, tanpa XP dan SRS, tapi menghitung streak. */
  completeStory(result: { unitId: string; correct: number; total: number }): Promise<Outcome>
  /** Tantangan kilat: jawaban masuk SRS seperti latihan, skor terbaik di `progress.lessons.kilat`. */
  completeFlash(result: FlashResult): Promise<FlashOutcome>
  completeKanaSession(result: KanaSessionResult): Promise<Outcome>
  /** Latihan tab Kata: jawabannya dicatat di `srs.items`, SRS yang sama dengan kata Paw di peta. */
  completeWordSession(result: KanaSessionResult): Promise<Outcome>
  completeStageExam(result: ExamResult): Promise<TestOutcome>
  completeStageSkip(result: StageSkipResult): Promise<TestOutcome>
  /**
   * Percobaan simulasi dicatat di `progress.units['jlpt-n5']` atau `['jlpt-n4']` (`SIMULATIONS`), di `attempts`. Percobaan resmi dihitung kegiatan
   * (streak); yang lulus menandai unit itu selesai, menaikkan `testScore`, dan memberi koban serta lencana sekali.
   * Latihan hanya masuk riwayat dan hasilnya null.
   */
  completeSimulation(attempt: ExamAttempt, level?: SimulationLevel): Promise<Outcome | null>
  /**
   * Set Latihan soal selesai: hanya masuk riwayat `progress.units['latsol-<level>-<jenis>']` (`attempts`), tanpa XP,
   * koban, lencana, streak, atau SRS.
   */
  completeLatsol(attempt: ExamAttempt, level: LatsolLevel, type: LatsolType): Promise<void>
  /** Simulasi JFT-Basic selesai: hanya masuk riwayat `progress.units['jft-simulasi']`, untuk menggilir set soal. */
  completeJft(attempt: ExamAttempt): Promise<void>
  /**
   * Tes Belajar di rumah: Paw yang lolos ditandai selesai di peta (`units['rumah:<paw>']` selesai) dan butirnya masuk
   * SRS; Paw yang belum lolos mencatat percobaannya supaya baru bisa dites lagi besok.
   */
  completeHomeCheck(result: HomeCheckResult): Promise<Outcome>
  completeTicket(result: TicketResult): Promise<TestOutcome>
  /** Mencatat obrolan unit selesai, dan menambah hitungan di `progress.lessons.ngobrol`. */
  completeChat(result: ChatResult): Promise<Outcome>
  recordCafeAttempt(attempt: CafeAttempt, matched: boolean): Promise<void>
  /** Mencatat surat sudah dibuka (`openedAt`), sekali saja; surat itu tidak lagi ditawarkan sebagai surat baru. */
  openLetter(letterId: string): Promise<void>
  /** Surat selesai dibaca: XP, target harian, nilai soal paham, dan waktu baca di `progress.lessons[<id surat>]`. */
  completeLetter(result: LetterResult): Promise<Outcome>
  /** Simpan kata dari surat atau latihan soal: butirnya jatuh tempo sekarang di SRS. */
  saveWord(itemId: string, source?: SavedFrom): Promise<void>
  /** Membatalkan Simpan selama surat masih terbuka: butir kembali ke keadaan sebelumnya (null berarti dihapus). */
  restoreWord(itemId: string, previous: SrsItem | null, previousWord: SrsItem | null): Promise<void>
  updateSettings(settings: Partial<Settings>): Promise<void>
  setDailyGoal(goal: DailyGoal): Promise<void>
  setReason(reason: Reason): Promise<void>
  setMascot(mascot: MascotId): Promise<void>
  /** Menyimpan warna bulu, warna mata, dan nama kucing. Nama kosong berarti memakai nama karakternya. */
  setCatLook(look: CatLook, name: string): Promise<void>
  /** Mengganti nama panggilan yang tampil di profil; nama kosong diabaikan. */
  setDisplayName(name: string): Promise<void>
  /** Memakai satu set yang sudah dimiliki, atau null untuk tanpa kostum. */
  setWear(id: SetId | null): Promise<void>
  /** Membeli satu set dengan koban: memeriksa katalog, kepemilikan, kota, dan saldo. XP tidak berkurang. */
  buyItem(id: string): Promise<BuyResult | { ok: false; reason: 'noUser' }>
  /** Menandai kartu pemberitahuan migrasi lemari di Lemari sebagai sudah dibaca. */
  dismissClosetNotice(): Promise<void>
  /** Toko sudah dibuka: titik merah pada ikon Toko hilang dan tidak kembali. */
  markShopSeen(): Promise<void>
  /** Ikon Toko sudah memantul sekali. */
  markShopNudged(): Promise<void>
  /** Menandai tur pengenalan aplikasi di Belajar sudah dilihat atau dilewati. */
  markTourSeen(): Promise<void>
}

/** `tap`: getar halus saat memilih jawaban di mode ujian, tanpa bunyi supaya benar atau salah tidak bocor. */
export type CueKind = 'correct' | 'wrong' | 'done' | 'celebrate' | 'combo' | 'tap'

export interface AudioService {
  readonly supported: boolean
  /** Getaran hanya tersedia di browser yang mendukung Vibration API (Android, bukan iPhone). */
  readonly hapticsSupported: boolean
  /** Nama suara rekaman, misalnya "Azure:ja-JP-NanamiNeural". Null kalau belum ada rekaman. */
  readonly voiceCredit: string | null
  /** Huruf ini punya klip sendiri (diputar dengan `speaker: 'kana'`). */
  hasLetter(kana: string): boolean
  /** Teks ini bisa dibacakan dengan baik: lewat suara perangkat yang dipilih atau rekaman. */
  hasVoice(text: string): boolean
  /** Nama suara Jepang perangkat yang layak dipakai, atau null kalau tidak ada. */
  deviceVoiceName(): string | null
  /** Daftar suara perangkat dimuat belakangan oleh browser; dipanggil setiap daftarnya berubah. */
  onVoicesChange(listener: () => void): () => void
  /** Mulai mengunduh rekaman untuk teks-teks ini (misalnya semua teks di satu sesi atau kata yang tampil), sesuai urutannya. */
  preload(
    texts: Iterable<string | { text: string; slow?: boolean; speaker?: VoiceSpeaker }>,
    options?: { prioritize?: boolean },
  ): void
  /** `speaker` memilih suara kucing di obrolan dan cerita; tanpa rekamannya dipakai suara soal pelajaran. */
  play(text: string, options?: { slow?: boolean; speaker?: VoiceSpeaker }): void
  stop(): void
  cue(kind: CueKind): void
  /**
   * Musik jazz pelan di obrolan kucing, kecuali dimatikan di pengaturan. Mengecil saat
   * suara dibacakan.
   */
  startMusic(): void
  stopMusic(): void
  /** Sedang membacakan teks Jepang, untuk kucing yang ikut berbicara. */
  isSpeaking(): boolean
  onSpeakingChange(listener: () => void): () => void
}

export interface ContentService {
  getCourse(): Promise<Course>
  getUnit(unitId: string): Promise<UnitContent | null>
  getItems(): Promise<Record<string, Item>>
  getKanaTable(): Promise<KanaTable>
  getExam(examId: string): Promise<ExamContent | null>
  /** Soal simulasi JLPT dan contoh soalnya (mode ujian); bawaannya N5. */
  getSimulation(level?: SimulationLevel): Promise<SimulationContent>
  /** Contoh soal JFT-Basic, dengan pertanyaan dan penjelasan dalam bahasa antarmuka. */
  getJftSample(): Promise<JftSample>
  getJftSimulation(): Promise<JftSimulation>
  /** Bank Latihan soal JLPT satu level, per jenis soal. */
  getLatsol(level?: LatsolLevel): Promise<LatsolContent>
  /** Urutan goresan: kana (bawaan) atau kanji, dimuat terpisah. */
  getStrokes(kind?: 'kana' | 'kanji'): Promise<StrokeData>
  /** Gambar cara ingat huruf kana dasar, dimuat terpisah. */
  getKanaHints(): Promise<Record<string, KanaHint>>
  getKanjiHints(): Promise<Record<string, KanjiHint>>
  /** Naskah obrolan kucing, satu per unit. */
  getChats(): Promise<ChatScript[]>
  /** Surat Tegami, satu per tahap pemicu. */
  getLetters(): Promise<LetterScript[]>
}
