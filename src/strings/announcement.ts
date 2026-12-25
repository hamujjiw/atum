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
  slides: {
    next: 'Lanjut',
    back: 'Kembali',
    step: (n: number, total: number) => `Halaman ${n} dari ${total}`,
  },
  news: {
    /** Isi untuk Riwayat dan versi aplikasi lama. */
    summary:
      'Huruf sekarang punya cara ingat, dan Simulasi JFT-Basic lagi gratis. Ada juga Balap Kucing tiap minggu!',
    open: 'Lihat balapan',
    letters: {
      title: 'Belajar huruf jadi lebih gampang',
      body: 'Kana dan kanji sekarang punya cara ingat dan contoh urutan goresan.',
    },
    jft: {
      title: 'Simulasi JFT lagi gratis',
      list: ['48 soal, 60 menit', 'Ada bagian mendengar', 'Buka di Ulangan, bagian Ujian'],
    },
    race: {
      title: 'Ada Balap Kucing tiap minggu',
      list: ['Belajar dan kumpulin XP', 'Mulai lagi dari nol tiap Senin', 'Juara 1 dapat 40 koban'],
    },
  },
  datePoll: {
    done: 'Selesai',
    intro: {
      title: 'Atum bakal punya paket berbayar',
      body: 'Ini yang bikin Atum bisa jalan terus dan makin lengkap.',
      free: 'Kana dan N5 tetap gratis',
      freeNote: 'Selamanya, tanpa iklan',
      list: ['N4 dan N3 nanti butuh paket', 'Buat biaya server dan materi baru'],
    },
    date: {
      title: 'Enaknya mulai kapan?',
      body: 'Bantu kami pilih tanggalnya, ya.',
      voted: (n: number) => `${n.toLocaleString('id')} orang udah milih`,
    },
    compare: {
      title: 'Dapetnya apa aja?',
      yes: 'Dapat',
      no: 'Terkunci',
      plans: [
        ['Gratis', 'Rp0', 'selamanya'],
        ['Pass', 'Rp19.000', '1 bulan'],
        ['Maneki', 'Rp49.000', 'sekali bayar'],
      ],
      rows: ['Kana & N5', 'N4 & N3', 'N2 begitu rilis', 'JFT, latihan soal, dll.', 'Kostum Maneki'],
      note: 'N5 penuh itu bonus buat akun yang daftar sebelum paket dibuka.',
    },
    note: { title: 'Ada kritik atau saran buat Atum?', field: 'Tulis di sini (opsional)' },
    plan: {
      title: 'Kamu bakal pilih yang mana?',
      body: 'Ini cuma polling, belum bayar apa pun.',
      options: [
        ['Maneki', 'Rp49.000, sekali bayar'],
        ['Atum Pass', 'Mulai Rp19.000'],
        ['Gratis dulu', 'Cuma Kana dan N5'],
      ],
    },
  },
  plan: {
    interested: 'Aku tertarik',
    noted: 'Siap, kamu dikabarin pas Maneki dibuka.',
    note: 'Ada masukan? (opsional)',
    noteFailed: 'Masukanmu belum terkirim. Coba lewat Pengaturan.',
    later: 'Nanti dulu',
    stillFree: 'Masih gratis, paket belum dibuka',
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
      was: 'Rp228.000',
    },
    maneki: {
      title: 'Maneki: sekali bayar, buka selamanya',
      price: 'Rp49.000',
      slots: 'Cuma 100 slot',
      perks: [
        'Akses N4 & N3 langsung aktif',
        'Akses N2 begitu rilis',
        'Kostum, lencana, & tag Maneki',
      ],
    },
    closing: {
      title: 'Tertarik sama Maneki?',
      body: 'Tanggal mulainya pasti kami kabarin dulu.',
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
  slides: {
    next: 'Next',
    back: 'Back',
    step: (n, total) => `Page ${n} of ${total}`,
  },
  news: {
    summary:
      'Characters now come with memory tips, and the JFT-Basic simulation is free for now. There’s a weekly Cat Race too!',
    open: 'See the race',
    letters: {
      title: 'Learning characters just got easier',
      body: 'Kana and kanji now have memory tips and stroke order guides.',
    },
    jft: {
      title: 'The JFT simulation is free for now',
      list: ['48 questions, 60 minutes', 'Listening included', 'Find it in Review, under Exam'],
    },
    race: {
      title: 'There’s a Cat Race every week',
      list: [
        'Study and collect XP',
        'Everyone starts fresh on Monday',
        'First place wins 40 koban',
      ],
    },
  },
  datePoll: {
    done: 'Done',
    intro: {
      title: 'Paid plans are coming to Atum',
      body: 'This is what helps Atum keep going and growing.',
      free: 'Kana and N5 stay free',
      freeNote: 'Forever, with no ads',
      list: ['N4 and N3 will need a plan', 'Pays for servers and new lessons'],
    },
    date: {
      title: 'When should we start?',
      body: 'Help us pick the date.',
      voted: (n) =>
        n === 1 ? '1 person has voted' : `${n.toLocaleString('en')} people have voted`,
    },
    compare: {
      title: 'What do you get?',
      yes: 'Included',
      no: 'Locked',
      plans: [
        ['Free', 'Rp0', 'forever'],
        ['Pass', 'Rp19,000', '1 month'],
        ['Maneki', 'Rp49,000', 'pay once'],
      ],
      rows: ['Kana & N5', 'N4 & N3', 'N2 on release', 'JFT, tests, and more', 'Maneki costume'],
      note: 'Full N5 is a bonus for accounts created before plans open.',
    },
    note: { title: 'Any feedback for Atum?', field: 'Write it here (optional)' },
    plan: {
      title: 'Which one would you pick?',
      body: 'Just a poll, you won’t pay anything now.',
      options: [
        ['Maneki', 'Rp49,000, pay once'],
        ['Atum Pass', 'From Rp19,000'],
        ['Free for now', 'Only Kana and N5'],
      ],
    },
  },
  plan: {
    interested: 'I’m interested',
    noted: 'Got it, we’ll tell you when Maneki opens.',
    note: 'Any thoughts? (optional)',
    noteFailed: 'Your note didn’t send. Try again from Settings.',
    later: 'Maybe later',
    stillFree: 'Still free, plans aren’t open yet',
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
      was: 'Rp228,000',
    },
    maneki: {
      title: 'Maneki: pay once, unlock forever',
      price: 'Rp49,000',
      slots: 'Only 100 slots',
      perks: ['Instant access to N4 & N3', 'N2 access on release', 'Maneki costume, badge, & tag'],
    },
    closing: {
      title: 'Interested in Maneki?',
      body: 'We’ll let you know the start date first.',
    },
  },
}

export const announcementTexts = { id, en }
export const announcementLocale = localeService.locale === 'en' ? 'en' : 'id'
