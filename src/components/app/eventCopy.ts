import type { EventTaskId, SeasonalEventId } from '@/domain/seasonalEvent'
import { localeService } from '@/services/local/localeService'

export interface EventCopy {
  kicker: string
  titlePrefix: string
  titleJp: string
  until: string
  untilShort: string
  unlockedShort: string
  unlockedInCloset: string
  collapsedDone: string
  shopKicker: string
  streakTitle: string
  back: string
  stageKicker: string
  stampTitle: string
  stampSub: (points: number, target: number) => string
  stampUnlockedSub: string
  stampRewardSlot: string
  stampFilledSlot: (n: number) => string
  stampEmptySlot: (n: number) => string
  pointsLabel: (points: number, target: number) => string
  pointsUnlocked: (points: number, target: number) => string
  returnsNote: string
  todayHeading: string
  todayDoneSub: (done: number, total: number) => string
  pointReward: string
  wearNow: string
  wearing: string
  viewCloset: string
  statusDone: string
  statusTodo: string
  actionLearn: string
  actionReview: string
  actionKanaReview: string
  dailyPageTitle: string
  dailyKicker: string
  dailyKobanStatus: (today: number, cap: number) => string
  dailyKobanCapped: (cap: number) => string
  dailyKobanDesc: (cap: number) => string
  dailyKobanCappedDesc: string
  dailyRewardDone: string
  dailyRewardTodo: string
  dailyFootnote: string
  taskShort: Record<EventTaskId, string>
  taskFull: Record<EventTaskId, string>
  taskKanaReviewFull: string
  wardrobeTab: string
  wardrobeStripTitle: string
  wardrobeStripAction: string
  wardrobeStripEmpty: string
  wardrobeStripEmptyMeta: string
  wardrobeActiveTileSub: (points: number, target: number) => string
  wardrobeEmptyCollection: string
  wardrobeToEvent: string
  wardrobeBarProgress: (points: number, target: number, until: string) => string
}

interface EventThemeCopy {
  titlePrefix: string
  titleJp: string
  until: string
  untilShort: string
  stageKicker: string
  stampTitle: string
  stampRewardSlot: string
  returnsNote: string
  wardrobeStripTitle: string
}

const ID_THEMES: Record<SeasonalEventId, EventThemeCopy> = {
  'santa-2026': {
    titlePrefix: 'Event Desember',
    titleJp: 'そりサンタ',
    until: 'Sampai 31 Des',
    untilShort: '31 Des',
    stageKicker: 'Hadiah 10 cap · Set Langka',
    stampTitle: 'Kartu cap Desember',
    stampRewardSlot: 'Hadiah set Santa Kereta Salju',
    returnsNote:
      'Set ini balik lagi tiap Desember. Yang sudah terbuka tetap tersimpan selamanya di Lemari.',
    wardrobeStripTitle: 'Event Desember',
  },
  'oshogatsu-2027': {
    titlePrefix: 'Event',
    titleJp: 'お正月',
    until: 'Sampai 25 Jan',
    untilShort: '25 Jan',
    stageKicker: 'Hadiah 12 cap · Set Langka',
    stampTitle: 'Kartu cap Tahun Baru',
    stampRewardSlot: 'Hadiah set Boneka Salju',
    returnsNote:
      'Set ini balik lagi tiap Tahun Baru. Yang sudah terbuka tetap tersimpan selamanya di Lemari.',
    wardrobeStripTitle: 'Event Tahun Baru',
  },
}

const EN_THEMES: Record<SeasonalEventId, EventThemeCopy> = {
  'santa-2026': {
    titlePrefix: 'December Event',
    titleJp: 'そりサンタ',
    until: 'Until Dec 31',
    untilShort: 'Dec 31',
    stageKicker: '10-stamp reward · Rare set',
    stampTitle: 'December stamp card',
    stampRewardSlot: 'Santa Sleigh set reward',
    returnsNote:
      'This set returns every December. Once unlocked, it stays in your Wardrobe forever.',
    wardrobeStripTitle: 'December Event',
  },
  'oshogatsu-2027': {
    titlePrefix: 'Event',
    titleJp: 'お正月',
    until: 'Until Jan 25',
    untilShort: 'Jan 25',
    stageKicker: '12-stamp reward · Rare set',
    stampTitle: 'New Year stamp card',
    stampRewardSlot: 'New Year Snowman set reward',
    returnsNote:
      'This set returns every New Year. Once unlocked, it stays in your Wardrobe forever.',
    wardrobeStripTitle: 'New Year Event',
  },
}

const ID_BASE = {
  kicker: 'Event',
  unlockedShort: 'Didapat',
  unlockedInCloset: 'Sudah masuk lemari',
  collapsedDone: 'Misi hari ini selesai',
  shopKicker: 'Hadiah event',
  streakTitle: 'Event',
  back: 'Kembali',
  stampSub: (points: number, target: number) =>
    `${points} dari ${target} cap · maksimal 3 cap per hari`,
  stampUnlockedSub: 'Set sudah terbuka otomatis di Lemari.',
  stampFilledSlot: (n: number) => `Cap ${n}, terisi`,
  stampEmptySlot: (n: number) => `Cap ${n}, kosong`,
  pointsLabel: (points: number, target: number) => `${points} dari ${target} cap`,
  pointsUnlocked: () => 'Set terbuka',
  todayHeading: 'Misi hari ini',
  todayDoneSub: (done: number, total: number) => `${done}/${total} selesai`,
  pointReward: '+1 cap',
  wearNow: 'Pakai sekarang',
  wearing: 'Sedang dipakai',
  viewCloset: 'Lihat di Lemari',
  statusDone: 'selesai',
  statusTodo: 'belum selesai',
  actionLearn: 'Belajar',
  actionReview: 'Ulangan',
  actionKanaReview: 'Latihan',
  dailyPageTitle: 'Misi harian',
  dailyKicker: 'Ritme belajar harian',
  dailyKobanStatus: (today: number, cap: number) => `${today} dari ${cap} koban hari ini`,
  dailyKobanCapped: (cap: number) => `Batas ${cap} koban hari ini penuh`,
  dailyKobanDesc: (cap: number) =>
    `Tuntaskan misi harian untuk menambah koban di dalam batas ${cap} koban per hari.`,
  dailyKobanCappedDesc:
    'Kamu tetap bisa menuntaskan misi hari ini untuk menjaga ritme belajar harian.',
  dailyRewardDone: 'Tuntas',
  dailyRewardTodo: 'Harian',
  dailyFootnote:
    'Event musiman berikutnya akan muncul otomatis di halaman ini saat bulan berganti.',
  taskShort: {
    sesi: 'Sesi baru',
    target: 'Target',
    ulangan: 'Ulangan',
  },
  taskFull: {
    sesi: 'Selesaikan 1 sesi belajar baru',
    target: 'Capai target harian',
    ulangan: 'Ulang minimal 5 butir jatuh tempo',
  },
  taskKanaReviewFull: 'Ulang latihan Kana (minimal 5 soal)',
  wardrobeTab: 'Event',
  wardrobeStripAction: 'Misi',
  wardrobeStripEmpty: 'Belum ada event aktif',
  wardrobeStripEmptyMeta: 'Event baru datang tiap bulan',
  wardrobeActiveTileSub: (points: number, target: number) => `${points}/${target} cap`,
  wardrobeEmptyCollection: 'Kostum event yang sudah kamu raih akan tersimpan di sini.',
  wardrobeToEvent: 'Lihat misi',
  wardrobeBarProgress: (points: number, target: number, until: string) =>
    `${points}/${target} cap · ${until}`,
}

const EN_BASE = {
  kicker: 'Event',
  unlockedShort: 'Unlocked',
  unlockedInCloset: 'Added to your wardrobe',
  collapsedDone: 'Today’s missions done',
  shopKicker: 'Event gift',
  streakTitle: 'Event',
  back: 'Back',
  stampSub: (points: number, target: number) =>
    `${points} of ${target} stamps · up to 3 stamps per day`,
  stampUnlockedSub: 'This set is already unlocked in your Wardrobe.',
  stampFilledSlot: (n: number) => `Stamp ${n}, collected`,
  stampEmptySlot: (n: number) => `Stamp ${n}, empty`,
  pointsLabel: (points: number, target: number) => `${points} of ${target} stamps`,
  pointsUnlocked: () => 'Set unlocked',
  todayHeading: 'Today’s missions',
  todayDoneSub: (done: number, total: number) => `${done}/${total} done`,
  pointReward: '+1 stamp',
  wearNow: 'Wear now',
  wearing: 'Currently worn',
  viewCloset: 'Open Wardrobe',
  statusDone: 'completed',
  statusTodo: 'not completed',
  actionLearn: 'Learn',
  actionReview: 'Review',
  actionKanaReview: 'Practice',
  dailyPageTitle: 'Daily missions',
  dailyKicker: 'Daily study rhythm',
  dailyKobanStatus: (today: number, cap: number) => `${today} of ${cap} koban today`,
  dailyKobanCapped: (cap: number) => `Today’s ${cap}-koban cap is full`,
  dailyKobanDesc: (cap: number) =>
    `Finish daily missions to earn koban within the ${cap}-koban daily cap.`,
  dailyKobanCappedDesc: 'You can still complete today’s missions to keep your daily study rhythm.',
  dailyRewardDone: 'Done',
  dailyRewardTodo: 'Daily',
  dailyFootnote:
    'The next seasonal event will appear here automatically when the new month begins.',
  taskShort: {
    sesi: 'New lesson',
    target: 'Daily goal',
    ulangan: 'Review',
  },
  taskFull: {
    sesi: 'Finish 1 new learning session',
    target: 'Reach your daily goal',
    ulangan: 'Review at least 5 due items',
  },
  taskKanaReviewFull: 'Practice Kana review (at least 5 prompts)',
  wardrobeTab: 'Event',
  wardrobeStripAction: 'Missions',
  wardrobeStripEmpty: 'No active event',
  wardrobeStripEmptyMeta: 'A new event arrives each month',
  wardrobeActiveTileSub: (points: number, target: number) => `${points}/${target} stamps`,
  wardrobeEmptyCollection: 'Event costumes you unlock will stay saved here.',
  wardrobeToEvent: 'View missions',
  wardrobeBarProgress: (points: number, target: number, until: string) =>
    `${points}/${target} stamps · ${until}`,
}

export function eventCopy(eventId: SeasonalEventId = 'santa-2026'): EventCopy {
  if (localeService.locale === 'en') {
    return { ...EN_BASE, ...(EN_THEMES[eventId] ?? EN_THEMES['santa-2026']) }
  }
  return { ...ID_BASE, ...(ID_THEMES[eventId] ?? ID_THEMES['santa-2026']) }
}
