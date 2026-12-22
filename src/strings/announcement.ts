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
      title: 'Makasih ya, udah sejauh ini',
      body: 'Atum tumbuh pelan-pelan, dan sekarang udah lebih dari 2.600 akun belajar bareng di sini. Tiap kali kamu balik buat satu Paw lagi, itu berarti banget buat kami.',
    },
    why: {
      title: 'Yuk, melangkah lebih jauh',
      free: 'Tenang, Kana dan Fukuoka akan gratis selamanya, tanpa iklan. Karena kamu udah di sini dari awal, Hiroshima juga gratis!',
      body: 'Tapi kalau kamu mau berkomitmen dan belajar bahasa Jepang lebih lanjut, nanti ada paket berbayar. Ini buat bantu:',
      reasons: [
        'N2, kaiwa, dan latihan JFT',
        'Versi mobile (lagi proses)',
        'Biaya server tiap bulan',
      ],
    },
    pass: {
      title: 'Lanjut terus dengan atum Pass',
      body: 'Nanti N4 sampai N2 kekunci di versi gratis. Pass buka semuanya, plus simulasi JLPT dan Buku Paw!',
      open: 'Gratis: Kana, Fukuoka',
      locked: 'Kekunci: N4, N3, N2',
      prices: [
        ['1 bulan', 'Rp19.000'],
        ['3 bulan', 'Rp49.000'],
        ['12 bulan', 'Rp99.000'],
      ],
      perMonth: 'cuma Rp8.250 sebulan',
      note: 'Progresmu tetap aman walau Pass habis. Tanpa perpanjangan otomatis.',
    },
    maneki: {
      title: 'Maneki: bayar sekali, kebuka selamanya',
      price: 'Rp49.000',
      slots: '50 slot pertama',
      perks: ['N4 dan N3 langsung kebuka', 'N2 segera nyusul', 'Kostum, lencana, dan tag Maneki'],
      note: 'Belum bayar sekarang, tanggalnya dikabarin dulu.',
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
      title: 'Thank you for coming this far',
      body: 'atum grew little by little, and now more than 2,600 accounts are learning here together. Every time you come back for one more Paw, it means the world to us.',
    },
    why: {
      title: 'Let’s go even further together',
      free: 'Don’t worry, Kana and Fukuoka stay free forever, with no ads. You’ve been here early, so Hiroshima is free too!',
      body: 'If you’re ready to commit and take your Japanese further, paid plans are coming. They help fund:',
      reasons: [
        'N2, kaiwa, and JFT practice',
        'Mobile version (in progress)',
        'Monthly server costs',
      ],
    },
    pass: {
      title: 'Keep going with atum Pass',
      body: 'N4 to N2 will be locked on the free plan. Pass opens them all, plus JLPT simulations and Paw Books!',
      open: 'Free: Kana, Fukuoka',
      locked: 'Locked: N4, N3, N2',
      prices: [
        ['1 month', 'Rp19,000'],
        ['3 months', 'Rp49,000'],
        ['12 months', 'Rp99,000'],
      ],
      perMonth: 'just Rp8,250 a month',
      note: 'Your progress stays safe if Pass ends. No auto-renewal.',
    },
    maneki: {
      title: 'Maneki: pay once, open forever',
      price: 'Rp49,000',
      slots: 'First 50 spots',
      perks: ['N4 and N3 open right away', 'N2 coming soon', 'Maneki outfit, badge, and tag'],
      note: 'Nothing to pay yet. We’ll share the date first.',
    },
  },
}

export const announcementTexts = { id, en }
export const announcementLocale = localeService.locale === 'en' ? 'en' : 'id'
