import { localeService } from '@/services/local/localeService'

/**
 * Teks pengingat dan notifikasi aplikasi toko. Terpisah dari id.ts dan en.ts karena web tidak pernah memakainya,
 * sedangkan keduanya ikut muat pertama.
 */
const id = {
  title: 'Pengingat belajar',
  time: 'Jam',
  timeLabel: 'Jam pengingat',
  denied: 'Izin notifikasi atum masih mati di pengaturan HP.',
  askTitle: 'Mau diingetin belajar?',
  askBody: 'Sekali sehari di jam ini. Kalau hari itu sudah belajar, nggak ada notifikasi.',
  askYes: 'Ingetin aku',
  askLater: 'Nanti saja',
  daily: [
    { title: 'Waktunya belajar bareng kucingmu', body: 'Satu sesi aja cukup buat hari ini.' },
    { title: 'Kucingmu sudah siap', body: 'Yuk, lanjut dari yang terakhir.' },
    { title: 'Sebentar aja, yuk', body: 'Belajar sedikit hari ini, besok lebih gampang ingat.' },
  ],
  comeback: {
    title: 'Kucingmu kangen, nih!',
    body: 'Petamu masih di tempat terakhir kamu belajar.',
  },
  letter: { title: 'Ada surat buat kamu!', body: 'Yuk, buka dan baca bareng kucingmu.' },
  streak: (days: number) => ({
    title: `${days} hari beruntun, sayang kalau putus!`,
    body: 'Satu sesi pendek aja cukup.',
  }),
  eventStart: (event: string) => ({
    title: `Event ${event} udah mulai!`,
    body: 'Kumpulin capnya, dapetin kostumnya.',
  }),
  eventEnd: (event: string, left: number, end: string) => ({
    title: `Kurang ${left} cap lagi!`,
    body: `Event ${event} selesai ${end}.`,
  }),
}

const en: typeof id = {
  title: 'Study reminder',
  time: 'Time',
  timeLabel: 'Reminder time',
  denied: 'Notifications for atum are still off in your phone settings.',
  askTitle: 'Want a study reminder?',
  askBody: 'Once a day at this time. If you already studied that day, no notification.',
  askYes: 'Remind me',
  askLater: 'Maybe later',
  daily: [
    { title: 'Time to study with your cat', body: 'One session is enough for today.' },
    { title: 'Your cat is ready', body: 'Pick up where you left off.' },
    { title: 'Got a few minutes?', body: 'A little today makes tomorrow easier.' },
  ],
  comeback: { title: 'Your cat misses you!', body: 'Your map is right where you left it.' },
  letter: { title: 'You’ve got a letter!', body: 'Open it and read along with your cat.' },
  streak: (days) => ({
    title: `Keep your ${days}-day streak going!`,
    body: 'One short session is enough.',
  }),
  eventStart: (event) => ({
    title: `${event} is here!`,
    body: 'Collect the stamps and get the costume.',
  }),
  eventEnd: (event, left, end) => ({
    title: `Just ${left} ${left === 1 ? 'stamp' : 'stamps'} to go!`,
    body: `${event} ends on ${end}.`,
  }),
}

export const reminderText = localeService.locale === 'en' ? en : id
