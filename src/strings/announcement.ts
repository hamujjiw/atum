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
      title: 'Makasih udah belajar bareng atum',
      body: 'Udah lebih dari 2.600 akun yang ikut belajar. Seneng banget lihat semangat kamu!',
    },
    why: {
      title: 'Nanti ada paket berbayar',
      body: 'Biar atum terus jalan dan berkembang.',
      reasons: [
        'Biaya server tiap bulan',
        'Materi N2, kaiwa, dan latihan JFT',
        'Versi mobile (lagi proses)',
      ],
      free: 'Kana dan N5 kamu tetap gratis.',
    },
    pass: {
      title: 'atum Pass',
      body: 'Buka semua materi N4 dan N3, tanpa perpanjangan otomatis.',
      prices: [
        ['1 bulan', 'Rp19.000'],
        ['3 bulan', 'Rp49.000'],
        ['12 bulan', 'Rp99.000'],
      ],
      note: 'Sekarang masih gratis. Tanggal mulainya nanti dikabarin dulu.',
    },
    maneki: {
      title: 'Maneki, sekali bayar selamanya',
      price: 'Rp49.000',
      slots: '50 slot pertama',
      perks: ['Semua materi N5 sampai N3', 'N2 begitu rilis', 'Kostum, lencana, dan tag Maneki'],
      note: 'Belum bayar apa-apa sekarang.',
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
      title: 'Thanks for learning with atum',
      body: 'More than 2,600 accounts have joined so far. Your energy makes our day!',
    },
    why: {
      title: 'Paid plans are coming',
      body: 'They keep atum running and growing.',
      reasons: [
        'Monthly server costs',
        'N2, kaiwa, and JFT practice',
        'Mobile version (in progress)',
      ],
      free: 'Kana and N5 stay free for you.',
    },
    pass: {
      title: 'atum Pass',
      body: 'Opens every N4 and N3 lesson, with no auto-renewal.',
      prices: [
        ['1 month', 'Rp19,000'],
        ['3 months', 'Rp49,000'],
        ['12 months', 'Rp99,000'],
      ],
      note: 'It’s all free for now. We’ll share the start date first.',
    },
    maneki: {
      title: 'Maneki, pay once, keep forever',
      price: 'Rp49,000',
      slots: 'First 50 spots',
      perks: ['Every lesson from N5 to N3', 'N2 once it’s out', 'Maneki outfit, badge, and tag'],
      note: 'Nothing to pay right now.',
    },
  },
}

export const announcementTexts = { id, en }
export const announcementLocale = localeService.locale === 'en' ? 'en' : 'id'
