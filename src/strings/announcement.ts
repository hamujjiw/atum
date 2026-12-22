import type { AnnouncementKind } from '@/domain/announcement'
import { localeService } from '@/services/local/localeService'

/** Terpisah dari id.ts dan en.ts karena hanya dipakai popup pengumuman yang dimuat malas dan dasbor admin. */
const id = {
  kinds: {
    info: 'Info',
    event: 'Event',
    promo: 'Promo',
    penting: 'Penting',
    polling: 'Polling',
    'terima-kasih': 'Terima kasih',
  } satisfies Record<AnnouncementKind, string>,
  ok: 'Oke',
  later: 'Nanti aja',
  read: 'Aku udah baca',
  thanks: 'Makasih udah jawab!',
  plan: {
    next: 'Lanjut',
    back: 'Kembali',
    step: (n: number, total: number) => `Halaman ${n} dari ${total}`,
    interested: 'Aku tertarik',
    noted: 'Siap, kamu dikabarin pas Maneki dibuka.',
    note: 'Ada masukan? (opsional)',
    noteFailed: 'Masukanmu belum terkirim. Coba lewat Pengaturan.',
    hello: {
      title: 'Makasih udah ada di sini',
      body: 'Sekarang ada lebih dari 2.600 akun yang belajar bareng. Tiap kali kamu balik belajar, itu berarti banget buat kami.',
    },
    free: {
      title: 'Tenang, yang gratis tetap gratis',
      list: ['Kana dan Fukuoka, selamanya', 'Hiroshima, hadiah buat kamu', 'Tetap tanpa iklan'],
    },
    why: {
      title: 'Banyak yang lagi disiapin',
      list: ['Materi N2', 'Kaiwa dan latihan JFT', 'Versi mobile'],
      body: 'Buat biaya server dan pengembangannya, nanti ada paket berbayar.',
    },
    pass: {
      title: 'Mau belajar lebih jauh?',
      body: 'Nanti N4 sampai N2 kekunci di versi gratis. atum Pass buka semuanya.',
      prices: [
        ['1 bulan', 'Rp19.000'],
        ['3 bulan', 'Rp49.000'],
        ['12 bulan', 'Rp99.000'],
      ],
      perMonth: 'cuma Rp8.250 sebulan',
      note: 'Tanpa perpanjangan otomatis, progres tetap aman.',
    },
    maneki: {
      title: 'Maneki, sekali bayar selamanya',
      price: 'Rp49.000',
      slots: '50 slot pertama',
      perks: ['N4 dan N3, N2 segera nyusul', 'Kostum, lencana, dan tag khusus'],
      note: 'Belum bayar sekarang, nanti dikabarin.',
    },
  },
}

export type AnnouncementStrings = typeof id

const en: AnnouncementStrings = {
  kinds: {
    info: 'News',
    event: 'Event',
    promo: 'Offer',
    penting: 'Important',
    polling: 'Quick poll',
    'terima-kasih': 'Thank you',
  },
  ok: 'Okay',
  later: 'Maybe later',
  read: 'Got it',
  thanks: 'Thanks for answering!',
  plan: {
    next: 'Next',
    back: 'Back',
    step: (n, total) => `Page ${n} of ${total}`,
    interested: 'I’m interested',
    noted: 'Got it, we’ll tell you when Maneki opens.',
    note: 'Any thoughts? (optional)',
    noteFailed: 'Your note didn’t send. Try again from Settings.',
    hello: {
      title: 'Thank you for being here',
      body: 'More than 2,600 accounts are learning together now. Every time you come back, it means a lot to us.',
    },
    free: {
      title: 'Don’t worry, free stays free',
      list: ['Kana and Fukuoka, forever', 'Hiroshima, our gift to you', 'Still no ads'],
    },
    why: {
      title: 'More is on the way',
      list: ['N2 lessons', 'Kaiwa and JFT practice', 'Mobile version'],
      body: 'To cover servers and development, paid plans are coming.',
    },
    pass: {
      title: 'Ready to go further?',
      body: 'N4 to N2 will be locked on the free plan. atum Pass opens them all.',
      prices: [
        ['1 month', 'Rp19,000'],
        ['3 months', 'Rp49,000'],
        ['12 months', 'Rp99,000'],
      ],
      perMonth: 'just Rp8,250 a month',
      note: 'No auto-renewal, and your progress stays safe.',
    },
    maneki: {
      title: 'Maneki, yours with one payment',
      price: 'Rp49,000',
      slots: 'First 50 spots',
      perks: ['N4 and N3, with N2 to follow', 'Special outfit, badge, and tag'],
      note: 'Nothing to pay yet. We’ll let you know.',
    },
  },
}

export const announcementTexts = { id, en }
export const announcementLocale = localeService.locale === 'en' ? 'en' : 'id'
