import type { EventTaskId } from '@/domain/seasonalEvent'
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
}

const ID: EventCopy = {
  kicker: 'Event',
  titlePrefix: 'Event',
  titleJp: 'お正月',
  until: 'Sampai 11 Jan',
  untilShort: '11 Jan',
  unlockedShort: 'Didapat',
  unlockedInCloset: 'Sudah masuk lemari',
  collapsedDone: 'Misi hari ini selesai',
  shopKicker: 'Hadiah event',
  streakTitle: 'Event',
  back: 'Kembali',
  stageKicker: 'Hadiah 10 cap · Set eksklusif',
  stampTitle: 'Kartu cap Tahun Baru',
  stampSub: (points, target) => `${points} dari ${target} cap · maksimal 3 cap per hari`,
  stampUnlockedSub: 'Set sudah terbuka otomatis di Lemari.',
  stampRewardSlot: 'Hadiah set Boneka Salju',
  stampFilledSlot: (n) => `Cap ${n}, terisi`,
  stampEmptySlot: (n) => `Cap ${n}, kosong`,
  pointsLabel: (points, target) => `${points} dari ${target} cap`,
  pointsUnlocked: () => 'Set terbuka',
  returnsNote:
    'Set ini balik lagi tiap Tahun Baru. Yang sudah terbuka tetap tersimpan selamanya di Lemari.',
  todayHeading: 'Misi hari ini',
  todayDoneSub: (done, total) => `${done}/${total} selesai`,
  pointReward: '+1 cap',
  wearNow: 'Pakai sekarang',
  wearing: 'Sedang dipakai',
  viewCloset: 'Lihat di Lemari',
  statusDone: 'selesai',
  statusTodo: 'belum selesai',
  actionLearn: 'Belajar',
  actionReview: 'Ulangan',
  dailyPageTitle: 'Misi harian',
  dailyKicker: 'Ritme belajar harian',
  dailyKobanStatus: (today, cap) => `${today} dari ${cap} koban hari ini`,
  dailyKobanCapped: (cap) => `Batas ${cap} koban hari ini penuh`,
  dailyKobanDesc: (cap) =>
    `Tuntaskan misi harian untuk menambah koban di dalam batas ${cap} koban per hari.`,
  dailyKobanCappedDesc:
    'Kamu tetap bisa menuntaskan misi hari ini untuk menjaga ritme belajar harian.',
  dailyRewardDone: 'Tuntas',
  dailyRewardTodo: 'Harian',
  dailyFootnote:
    'Event musiman berikutnya akan muncul otomatis di halaman ini saat musim berganti.',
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
}

const EN: EventCopy = {
  kicker: 'Event',
  titlePrefix: 'Event',
  titleJp: 'お正月',
  until: 'Until Jan 11',
  untilShort: 'Jan 11',
  unlockedShort: 'Unlocked',
  unlockedInCloset: 'Added to your wardrobe',
  collapsedDone: 'Today’s missions done',
  shopKicker: 'Event gift',
  streakTitle: 'Event',
  back: 'Back',
  stageKicker: '10-stamp reward · Exclusive set',
  stampTitle: 'New Year stamp card',
  stampSub: (points, target) => `${points} of ${target} stamps · up to 3 stamps per day`,
  stampUnlockedSub: 'This set is already unlocked in your Wardrobe.',
  stampRewardSlot: 'New Year Snowman set reward',
  stampFilledSlot: (n) => `Stamp ${n}, collected`,
  stampEmptySlot: (n) => `Stamp ${n}, empty`,
  pointsLabel: (points, target) => `${points} of ${target} stamps`,
  pointsUnlocked: () => 'Set unlocked',
  returnsNote: 'This set returns every New Year. Once unlocked, it stays in your Wardrobe forever.',
  todayHeading: 'Today’s missions',
  todayDoneSub: (done, total) => `${done}/${total} done`,
  pointReward: '+1 stamp',
  wearNow: 'Wear now',
  wearing: 'Currently worn',
  viewCloset: 'Open Wardrobe',
  statusDone: 'completed',
  statusTodo: 'not completed',
  actionLearn: 'Learn',
  actionReview: 'Review',
  dailyPageTitle: 'Daily missions',
  dailyKicker: 'Daily study rhythm',
  dailyKobanStatus: (today, cap) => `${today} of ${cap} koban today`,
  dailyKobanCapped: (cap) => `Today’s ${cap}-koban cap is full`,
  dailyKobanDesc: (cap) => `Finish daily missions to earn koban within the ${cap}-koban daily cap.`,
  dailyKobanCappedDesc: 'You can still complete today’s missions to keep your daily study rhythm.',
  dailyRewardDone: 'Done',
  dailyRewardTodo: 'Daily',
  dailyFootnote: 'The next seasonal event will appear here automatically when the season changes.',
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
}

export const eventCopy = (): EventCopy => (localeService.locale === 'en' ? EN : ID)
