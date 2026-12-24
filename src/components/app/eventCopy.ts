import type { EventTaskId, EventTheme, SeasonalEvent } from '@/domain/seasonalEvent'
import { localeService } from '@/services/local/localeService'

export const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1)

export interface EventCopy {
  /** Kalimat komik pembuka, satu per panel dengan patah barisnya (gambarnya di `eventStories.ts`). */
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
  /** Kalimat untuk yang kostumnya sudah dimiliki sejak tahun lalu. */
  kobanNote: (koban: number) => string
  stampKobanSlot: (koban: number) => string
  stampKobanDone: (koban: number) => string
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
  stageKicker: string
  stampTitle: string
  stampRewardSlot: string
  returnsNote: string
  wardrobeStripTitle: string
}

const ID_THEMES: Record<EventTheme, EventThemeCopy> = {
  santa: {
    titlePrefix: 'Event',
    titleJp: 'そりサンタ',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Desember',
    stampRewardSlot: 'Hadiah set Santa Kereta Salju',
    returnsNote:
      'Set ini balik lagi tiap Desember. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Desember',
  },
  oshogatsu: {
    titlePrefix: 'Event',
    titleJp: 'お正月',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Tahun Baru',
    stampRewardSlot: 'Hadiah set Boneka Salju',
    returnsNote:
      'Set ini balik lagi tiap Tahun Baru. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Tahun Baru',
    comic: [
      'Tahun baru,\nsalju di mana-mana!',
      'Kucingmu bikin\nteman dari salju!',
      'Lho, besoknya\ntinggal topinya?!',
      'Ya udah, dia aja yang jadi bonekanya!',
    ],
  },
  setsubun: {
    titlePrefix: 'Event',
    titleJp: '節分',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Setsubun',
    stampRewardSlot: 'Hadiah set Oni Mungil',
    returnsNote:
      'Set ini balik lagi tiap Februari. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Setsubun',
    comic: [
      'Tiap Setsubun,\noni dilempari kacang!',
      'Padahal dia\npenakut, huhu...',
      'Eh, kucingmu\nmalah ngajak main!',
      'Sejak hari itu, mereka jadi kembaran!',
    ],
  },
  hinamatsuri: {
    titlePrefix: 'Event',
    titleJp: 'ひな祭り',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Hinamatsuri',
    stampRewardSlot: 'Hadiah set Boneka Hina',
    returnsNote: 'Set ini balik lagi tiap Maret. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Hinamatsuri',
    comic: [
      'Panggung boneka\nudah siap!',
      'Lho, kursi paling\natas kosong?!',
      'Dicobain sebentar,\neh, ketiduran...',
      'Sst, putri barunya jangan dibangunin!',
    ],
  },
  hanami: {
    titlePrefix: 'Event',
    titleJp: 'お花見',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Hanami',
    stampRewardSlot: 'Hadiah set Dango Tiga Warna',
    returnsNote: 'Set ini balik lagi tiap April. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Hanami',
    comic: [
      'Semua orang\nlihat sakura!',
      'Kucingmu? Matanya\nke dango terus!',
      'Setusuk, dua tusuk...\nlho, habis semua?!',
      'Kebanyakan makan, malah jadi dango!',
    ],
  },
  tango: {
    titlePrefix: 'Event',
    titleJp: 'こいのぼり',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Koinobori',
    stampRewardSlot: 'Hadiah set Penunggang Koi',
    returnsNote: 'Set ini balik lagi tiap Mei. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Koinobori',
    comic: [
      'Bulan Mei, koi kain\nberkibar di langit!',
      'Aduh, talinya\nlepas satu!',
      'Kucingmu langsung\nlompat, hap!',
      'Eh, malah diajak terbang keliling!',
    ],
  },
  hotaru: {
    titlePrefix: 'Event',
    titleJp: 'ほたる',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Hotaru',
    stampRewardSlot: 'Hadiah set Lampion Kunang',
    returnsNote: 'Set ini balik lagi tiap Juni. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Hotaru',
    comic: [
      'Malam Juni,\nada yang kelap-kelip!',
      'Eh, yang satu ini\nketinggalan, huhu...',
      'Ya udah, malam ini\nnginep bareng!',
      'Lho, besoknya kucingmu ikut nyala?!',
    ],
  },
  tanabata: {
    titlePrefix: 'Event',
    titleJp: '七夕',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Tanabata',
    stampRewardSlot: 'Hadiah set Bintang Jatuh',
    returnsNote: 'Set ini balik lagi tiap Juli. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Tanabata',
    comic: [
      'Malam Tanabata,\nwaktunya bikin harapan!',
      'Harapan kucingmu?\nMain ke bintang!',
      'Lho, beneran\ndijemput?!',
      'Sampai di atas, malah dikira bintang!',
    ],
  },
  natsu: {
    titlePrefix: 'Event',
    titleJp: 'かき氷',
    stageKicker: 'Set Langka',
    stampTitle: 'Kartu cap Kakigori',
    stampRewardSlot: 'Hadiah set Es Serut',
    returnsNote: 'Set ini balik lagi tiap Agustus. Yang udah kamu dapat tetap di Lemari selamanya.',
    wardrobeStripTitle: 'Event Kakigori',
    comic: [
      'Agustus panasnya\nkebangetan, huhu!',
      'Eh, ada es serut\nsegede ini?!',
      'Kucingmu langsung\nnyebur!',
      'Adem banget, nggak mau keluar lagi!',
    ],
  },
}

const EN_THEMES: Record<EventTheme, EventThemeCopy> = {
  santa: {
    titlePrefix: 'Event',
    titleJp: 'そりサンタ',
    stageKicker: 'Rare set',
    stampTitle: 'December stamp card',
    stampRewardSlot: 'Santa Sleigh set reward',
    returnsNote: 'This set comes back every December. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'December Event',
  },
  oshogatsu: {
    titlePrefix: 'Event',
    titleJp: 'お正月',
    stageKicker: 'Rare set',
    stampTitle: 'New Year stamp card',
    stampRewardSlot: 'New Year Snowman set reward',
    returnsNote: 'This set comes back every New Year. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'New Year Event',
    comic: [
      'New Year, and\nsnow everywhere!',
      'Your cat makes\na snow friend!',
      'Wait, now it’s\njust a hat?!',
      'Fine, your cat will be the snowman!',
    ],
  },
  setsubun: {
    titlePrefix: 'Event',
    titleJp: '節分',
    stageKicker: 'Rare set',
    stampTitle: 'Setsubun stamp card',
    stampRewardSlot: 'Little Oni set reward',
    returnsNote: 'This set comes back every February. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Setsubun Event',
    comic: [
      'Every Setsubun,\nbeans fly at oni!',
      'But this one\nis so timid, sob...',
      'So your cat\nasks it to play!',
      'They’ve been twins ever since!',
    ],
  },
  hinamatsuri: {
    titlePrefix: 'Event',
    titleJp: 'ひな祭り',
    stageKicker: 'Rare set',
    stampTitle: 'Hinamatsuri stamp card',
    stampRewardSlot: 'Hina Doll set reward',
    returnsNote: 'This set comes back every March. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Hinamatsuri Event',
    comic: [
      'The doll stage\nis all set!',
      'Wait, the top seat\nis empty?!',
      'Your cat tries it...\nand dozes off!',
      'Shh, let the new princess sleep!',
    ],
  },
  hanami: {
    titlePrefix: 'Event',
    titleJp: 'お花見',
    stageKicker: 'Rare set',
    stampTitle: 'Hanami stamp card',
    stampRewardSlot: 'Hanami Dango set reward',
    returnsNote: 'This set comes back every April. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Hanami Event',
    comic: [
      'Everyone’s here\nfor the sakura!',
      'Your cat? Only\neyes for dango!',
      'One skewer, two...\nwait, all gone?!',
      'So much dango, your cat became one!',
    ],
  },
  tango: {
    titlePrefix: 'Event',
    titleJp: 'こいのぼり',
    stageKicker: 'Rare set',
    stampTitle: 'Koinobori stamp card',
    stampRewardSlot: 'Koi Rider set reward',
    returnsNote: 'This set comes back every May. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Koinobori Event',
    comic: [
      'It’s May, and koi\nfly in the sky!',
      'Uh-oh, one string\njust snapped!',
      'Your cat jumps...\ngot it!',
      'And off they go, up into the sky!',
    ],
  },
  hotaru: {
    titlePrefix: 'Event',
    titleJp: 'ほたる',
    stageKicker: 'Rare set',
    stampTitle: 'Hotaru stamp card',
    stampRewardSlot: 'Firefly Lantern set reward',
    returnsNote: 'This set comes back every June. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Hotaru Event',
    comic: [
      'A June night,\nfull of tiny lights!',
      'Oh no, this one\ngot left behind...',
      'Then it can stay\nover tonight!',
      'Wait, now your cat glows too?!',
    ],
  },
  tanabata: {
    titlePrefix: 'Event',
    titleJp: '七夕',
    stageKicker: 'Rare set',
    stampTitle: 'Tanabata stamp card',
    stampRewardSlot: 'Fallen Star set reward',
    returnsNote: 'This set comes back every July. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Tanabata Event',
    comic: [
      'Tanabata night,\ntime to make a wish!',
      'Your cat’s wish?\nVisit the stars!',
      'Wait, a star\nreally came?!',
      'Up there, everyone thinks it’s a star!',
    ],
  },
  natsu: {
    titlePrefix: 'Event',
    titleJp: 'かき氷',
    stageKicker: 'Rare set',
    stampTitle: 'Kakigori stamp card',
    stampRewardSlot: 'Shaved Ice set reward',
    returnsNote: 'This set comes back every August. Once you get it, it’s yours to keep.',
    wardrobeStripTitle: 'Kakigori Event',
    comic: [
      'August is way\ntoo hot, phew!',
      'Whoa, that’s a lot\nof shaved ice!',
      'Your cat jumps\nright in!',
      'So cool, it’s never coming out!',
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
  kobanNote: (koban: number) => `Setnya udah kamu punya, jadi hadiah tahun ini ${koban} koban.`,
  stampKobanSlot: (koban: number) => `Hadiah ${koban} koban`,
  stampKobanDone: (koban: number) => `${koban} koban udah masuk.`,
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
  kobanNote: (koban: number) => `You already have this set, so this year’s gift is ${koban} koban.`,
  stampKobanSlot: (koban: number) => `${koban} koban reward`,
  stampKobanDone: (koban: number) => `You got ${koban} koban.`,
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

const MONTHS = {
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

const FALLBACK: Pick<SeasonalEvent, 'theme' | 'end'> = { theme: 'santa', end: '2026-12-31' }

/** Teks event yang sedang jalan; tanggal akhirnya ikut kalender event, bukan ditulis per tema. */
export function eventCopy(event: Pick<SeasonalEvent, 'theme' | 'end'> = FALLBACK): EventCopy {
  const day = Number(event.end.slice(8))
  const month = Number(event.end.slice(5, 7)) - 1
  if (localeService.locale === 'en') {
    const untilShort = `${MONTHS.en[month]} ${day}`
    return { ...EN_BASE, ...EN_THEMES[event.theme], until: `Until ${untilShort}`, untilShort }
  }
  const untilShort = `${day} ${MONTHS.id[month]}`
  return { ...ID_BASE, ...ID_THEMES[event.theme], until: `Sampai ${untilShort}`, untilShort }
}
