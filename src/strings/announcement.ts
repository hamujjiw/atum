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
    later: 'Nanti dulu',
    stillFree: 'Sekarang semuanya masih gratis, paket belum dibuka.',
    hello: {
      title: 'Terima kasih ya, udah nemenin Atum sejauh ini',
      body: 'Atum bertumbuh pelan-pelan bareng 2.600+ akun pembelajar. Setiap kamu balik untuk satu Paw, itu sangat berarti buat kami!',
    },
    further: {
      title: 'Yuk, melangkah lebih jauh!',
      free: 'Kana dan Fukuoka tetap gratis selamanya, tanpa iklan.',
      body: 'Kalau suatu saat kamu siap komitmen lebih lanjut, paket berbayar kami bakal bantu:',
      list: ['N2, kaiwa, latihan JFT', 'Aplikasi mobile (dalam proses)', 'Biaya server bulanan'],
    },
    pass: {
      title: 'Lanjut terus bareng Atum Pass',
      body: 'Nanti, N4 sampai N2 dibuka lewat Pass.',
      prices: [
        ['1 bulan', 'Rp19.000'],
        ['3 bulan', 'Rp49.000'],
        ['12 bulan', 'Rp99.000'],
      ],
      perMonth: '(cuma Rp8.250/bulan)',
      note: 'Tanpa perpanjang otomatis. Tanggal mulainya pasti kami kabarin dulu.',
    },
    maneki: {
      title: 'Maneki: sekali bayar, buka selamanya',
      price: 'Rp49.000',
      slots: '50 slot pertama',
      perks: [
        'Akses N4 & N3 langsung aktif',
        'Akses N2 begitu rilis',
        'Kostum, lencana, & tag Maneki',
      ],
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
    later: 'Maybe later',
    stillFree: 'Everything is still free for now. Plans aren’t open yet.',
    hello: {
      title: 'Thank you for coming this far with Atum',
      body: 'Atum has been growing slowly with 2,600+ learner accounts. Every time you come back for one Paw, it really means a lot to us!',
    },
    further: {
      title: 'Let’s take it a step further!',
      free: 'Don’t worry! Kana and Fukuoka stay free forever, ad-free.',
      body: 'When you’re ready for deeper commitment, our paid plans will help fund:',
      list: ['N2, kaiwa, and JFT practice', 'Mobile app (in progress)', 'Monthly server costs'],
    },
    pass: {
      title: 'Keep going with Atum Pass',
      body: 'Later, N4 through N2 will open with Pass.',
      prices: [
        ['1 month', 'Rp19,000'],
        ['3 months', 'Rp49,000'],
        ['12 months', 'Rp99,000'],
      ],
      perMonth: '(just Rp8,250/month)',
      note: 'No auto-renewal. We’ll let you know the start date first.',
    },
    maneki: {
      title: 'Maneki: pay once, unlock forever',
      price: 'Rp49,000',
      slots: 'First 50 slots',
      perks: ['Instant access to N4 & N3', 'N2 access on release', 'Maneki costume, badge, & tag'],
    },
  },
}

export const announcementTexts = { id, en }
export const announcementLocale = localeService.locale === 'en' ? 'en' : 'id'
