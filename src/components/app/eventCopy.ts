import type { EventTaskId, SeasonalEventId } from '@/domain/seasonalEvent'
import { localeService } from '@/services/local/localeService'

export const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

export interface EventCopy {
  /** Kalimat komik pembuka, satu per panel (gambarnya di `eventStories.ts`). */
  comic?: readonly string[]
  comicNext: string
  comicDone: string
  comicAgain: string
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
  comic?: readonly string[]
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
    titlePrefix: 'Event',
    titleJp: 'そりサンタ',
    until: 'Sampai 31 Des',
    untilShort: '31 Des',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Desember',
    stampRewardSlot: 'Hadiah set Santa Kereta Salju',
    returnsNote:
      'Set ini balik lagi tiap Desember. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Desember',
  },
  'oshogatsu-2027': {
    titlePrefix: 'Event',
    titleJp: 'お正月',
    until: 'Sampai 25 Jan',
    untilShort: '25 Jan',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Tahun Baru',
    stampRewardSlot: 'Hadiah set Boneka Salju',
    returnsNote:
      'Set ini balik lagi tiap Tahun Baru. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Tahun Baru',
    comic: [
      'Tahun baru, salju di mana-mana!',
      'Kucingmu bikin teman dari salju.',
      'Besoknya, tinggal topi sama syalnya.',
      'Ya udah, kucingmu aja yang jadi bonekanya.',
    ],
  },
  'setsubun-2027': {
    titlePrefix: 'Event',
    titleJp: '節分',
    until: 'Sampai 25 Feb',
    untilShort: '25 Feb',
    stageKicker: 'Set Spesial',
    stampTitle: 'Kartu cap Setsubun',
    stampRewardSlot: 'Hadiah set Oni Mungil',
    returnsNote:
      'Set ini balik lagi tiap Februari. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Setsubun',
    comic: [
      'Tiap Setsubun, oni pasti dilempari kacang.',
      'Padahal oni yang satu ini penakut.',
      'Kucingmu malah ngajak dia main.',
      'Sejak hari itu, mereka jadi kembaran.',
    ],
  },
}

const EN_THEMES: Record<SeasonalEventId, EventThemeCopy> = {
  'santa-2026': {
    titlePrefix: 'Event',
    titleJp: 'そりサンタ',
    until: 'Until Dec 31',
    untilShort: 'Dec 31',
    stageKicker: 'Rare set',
    stampTitle: 'December stamp card',
    stampRewardSlot: 'Santa Sleigh set reward',
    returnsNote: 'This set comes back every December. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'December Event',
  },
  'oshogatsu-2027': {
    titlePrefix: 'Event',
    titleJp: 'お正月',
    until: 'Until Jan 25',
    untilShort: 'Jan 25',
    stageKicker: 'Rare set',
    stampTitle: 'New Year stamp card',
    stampRewardSlot: 'New Year Snowman set reward',
    returnsNote: 'This set comes back every New Year. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'New Year Event',
    comic: [
      'New Year, and snow everywhere!',
      'Your cat makes a friend out of snow.',
      'By morning, just a hat and scarf.',
      'Fine, your cat will be the snowman.',
    ],
  },
  'setsubun-2027': {
    titlePrefix: 'Event',
    titleJp: '節分',
    until: 'Until Feb 25',
    untilShort: 'Feb 25',
    stageKicker: 'Special set',
    stampTitle: 'Setsubun stamp card',
    stampRewardSlot: 'Little Oni set reward',
    returnsNote: 'This set comes back every February. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Setsubun Event',
    comic: [
      'Every Setsubun, oni get pelted with beans.',
      'But this oni is a total scaredy-cat.',
      'So your cat asks it to play.',
      'They’ve been twins ever since.',
    ],
  },
}

const ID_BASE = {
  comicNext: 'Lanjut',
  comicDone: 'Lihat event',
  comicAgain: 'Baca komiknya',
  kicker: 'Event',
  unlockedShort: 'Didapat',
  unlockedInCloset: 'Udah di Lemari',
  collapsedDone: 'Misi hari ini beres',
  shopKicker: 'Hadiah event',
  streakTitle: 'Event',
  back: 'Kembali',
  stampSub: (points: number, target: number) => `${points}/${target} cap, paling banyak 3 sehari`,
  stampUnlockedSub: 'Setnya udah masuk Lemari.',
  stampFilledSlot: (n: number) => `Cap ${n}, terisi`,
  stampEmptySlot: (n: number) => `Cap ${n}, kosong`,
  pointsLabel: (points: number, target: number) => `${points} dari ${target} cap`,
  pointsUnlocked: () => 'Set terbuka',
  todayHeading: 'Misi hari ini',
  todayDoneSub: (done: number, total: number) => `${done}/${total} beres`,
  pointReward: '+1 cap',
  wearNow: 'Pakai sekarang',
  wearing: 'Lagi dipakai',
  viewCloset: 'Buka Lemari',
  statusDone: 'selesai',
  statusTodo: 'belum selesai',
  actionLearn: 'Belajar',
  actionReview: 'Ulangan',
  actionKanaReview: 'Latihan',
  dailyPageTitle: 'Misi harian',
  dailyKicker: 'Belajar dikit tiap hari',
  dailyKobanStatus: (today: number, cap: number) => `${today}/${cap} koban hari ini`,
  dailyKobanCapped: (cap: number) => `Koban hari ini udah penuh (${cap})`,
  dailyKobanDesc: (cap: number) => `Beresin misi buat dapat koban, sampai ${cap} sehari.`,
  dailyKobanCappedDesc: 'Misinya tetap bisa kamu beresin biar belajarmu jalan terus.',
  dailyRewardDone: 'Beres',
  dailyRewardTodo: 'Harian',
  dailyFootnote: 'Event baru muncul di sini tiap ganti bulan.',
  taskShort: {
    sesi: 'Sesi baru',
    target: 'Target',
    ulangan: 'Ulangan',
  },
  taskFull: {
    sesi: 'Belajar 1 sesi baru',
    target: 'Capai target harian',
    ulangan: 'Ulang 5 item yang udah siap',
  },
  taskKanaReviewFull: 'Latihan Kana 5 soal tanpa salah',
  wardrobeTab: 'Event',
  wardrobeStripAction: 'Misi',
  wardrobeStripEmpty: 'Belum ada event aktif',
  wardrobeStripEmptyMeta: 'Event baru tiap bulan',
  wardrobeActiveTileSub: (points: number, target: number) => `${points}/${target} cap`,
  wardrobeEmptyCollection: 'Kostum event yang kamu dapat bakal tersimpan di sini.',
  wardrobeToEvent: 'Lihat misi',
  wardrobeBarProgress: (points: number, target: number, until: string) =>
    `${points}/${target} cap, ${lowerFirst(until)}`,
}

const EN_BASE = {
  comicNext: 'Next',
  comicDone: 'See the event',
  comicAgain: 'Read the comic',
  kicker: 'Event',
  unlockedShort: 'Unlocked',
  unlockedInCloset: 'In your Wardrobe',
  collapsedDone: 'Today’s missions done',
  shopKicker: 'Event gift',
  streakTitle: 'Event',
  back: 'Back',
  stampSub: (points: number, target: number) => `${points}/${target} stamps, up to 3 a day`,
  stampUnlockedSub: 'The set is in your Wardrobe.',
  stampFilledSlot: (n: number) => `Stamp ${n}, collected`,
  stampEmptySlot: (n: number) => `Stamp ${n}, empty`,
  pointsLabel: (points: number, target: number) => `${points} of ${target} stamps`,
  pointsUnlocked: () => 'Set unlocked',
  todayHeading: 'Today’s missions',
  todayDoneSub: (done: number, total: number) => `${done}/${total} done`,
  pointReward: '+1 stamp',
  wearNow: 'Wear now',
  wearing: 'Wearing',
  viewCloset: 'Open Wardrobe',
  statusDone: 'done',
  statusTodo: 'not done yet',
  actionLearn: 'Learn',
  actionReview: 'Review',
  actionKanaReview: 'Practice',
  dailyPageTitle: 'Daily missions',
  dailyKicker: 'A little every day',
  dailyKobanStatus: (today: number, cap: number) => `${today}/${cap} koban today`,
  dailyKobanCapped: (cap: number) => `Koban maxed out for today (${cap})`,
  dailyKobanDesc: (cap: number) => `Finish missions to earn koban, up to ${cap} a day.`,
  dailyKobanCappedDesc: 'You can still do today’s missions to keep your rhythm going.',
  dailyRewardDone: 'Done',
  dailyRewardTodo: 'Daily',
  dailyFootnote: 'A new event shows up here every month.',
  taskShort: {
    sesi: 'New lesson',
    target: 'Daily goal',
    ulangan: 'Review',
  },
  taskFull: {
    sesi: 'Do 1 new lesson',
    target: 'Hit your daily goal',
    ulangan: 'Review 5 ready items',
  },
  taskKanaReviewFull: 'Practice 5 Kana with no mistakes',
  wardrobeTab: 'Event',
  wardrobeStripAction: 'Missions',
  wardrobeStripEmpty: 'No active event',
  wardrobeStripEmptyMeta: 'A new event arrives each month',
  wardrobeActiveTileSub: (points: number, target: number) => `${points}/${target} stamps`,
  wardrobeEmptyCollection: 'Event costumes you get will stay here.',
  wardrobeToEvent: 'View missions',
  wardrobeBarProgress: (points: number, target: number, until: string) =>
    `${points}/${target} stamps, ${lowerFirst(until)}`,
}

export function eventCopy(eventId: SeasonalEventId = 'santa-2026'): EventCopy {
  if (localeService.locale === 'en') {
    return { ...EN_BASE, ...(EN_THEMES[eventId] ?? EN_THEMES['santa-2026']) }
  }
  return { ...ID_BASE, ...(ID_THEMES[eventId] ?? ID_THEMES['santa-2026']) }
}
