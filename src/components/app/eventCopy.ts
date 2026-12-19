import type { EventTaskId } from '@/domain/seasonalEvent'
import { localeService } from '@/services/local/localeService'

interface EventCopy {
  kicker: string
  titlePrefix: string
  titleJp: string
  until: string
  unlockedShort: string
  unlockedInCloset: string
  collapsedDone: string
  shopKicker: string
  streakTitle: string
  sheetSubtitle: string
  pointsLabel: (points: number, target: number) => string
  pointsUnlocked: (points: number, target: number) => string
  dailyCapNote: string
  returnsNote: string
  todayHeading: string
  wearNow: string
  wearing: string
  close: string
  statusDone: string
  statusTodo: string
  taskShort: Record<EventTaskId, string>
  taskFull: Record<EventTaskId, string>
}

const ID: EventCopy = {
  kicker: 'Event',
  titlePrefix: 'Event',
  titleJp: 'お正月',
  until: 'Sampai 11 Jan',
  unlockedShort: 'Didapat',
  unlockedInCloset: 'Sudah masuk lemari',
  collapsedDone: 'Misi hari ini selesai',
  shopKicker: 'Hadiah event',
  streakTitle: 'Event',
  sheetSubtitle: 'Set eksklusif Tahun Baru',
  pointsLabel: (points, target) => `${points} dari ${target} poin`,
  pointsUnlocked: () => 'Set terbuka',
  dailyCapNote: 'Paling banyak 3 poin per hari. Set terbuka otomatis saat 10 poin.',
  returnsNote: 'Set ini balik lagi tiap Tahun Baru.',
  todayHeading: 'Misi hari ini',
  wearNow: 'Pakai sekarang',
  wearing: 'Sedang dipakai',
  close: 'Mengerti',
  statusDone: 'selesai',
  statusTodo: 'belum selesai',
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
  unlockedShort: 'Unlocked',
  unlockedInCloset: 'Added to your wardrobe',
  collapsedDone: 'Today’s missions done',
  shopKicker: 'Event gift',
  streakTitle: 'Event',
  sheetSubtitle: 'Exclusive New Year set',
  pointsLabel: (points, target) => `${points} of ${target} points`,
  pointsUnlocked: () => 'Set unlocked',
  dailyCapNote: 'Up to 3 points per day. The set unlocks automatically at 10 points.',
  returnsNote: 'This set returns every New Year.',
  todayHeading: 'Today’s missions',
  wearNow: 'Wear now',
  wearing: 'Currently worn',
  close: 'Got it',
  statusDone: 'completed',
  statusTodo: 'not completed',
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
