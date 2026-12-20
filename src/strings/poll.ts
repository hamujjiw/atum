import { POLL_KOBAN, type PollChat, type PollFeature, type PollPrice } from '@/domain/poll'
import { localeService } from '@/services/local/localeService'

/**
 * Teks polling "langkah berikutnya". Terpisah dari id.ts dan en.ts karena hanya dipakai potongan malas
 * polling, sedangkan id.ts dan en.ts ikut muat pertama yang anggarannya sudah penuh.
 */
const id = {
  cardTitle: 'Bantu atum pilih langkah berikutnya?',
  cardBody: `Empat pertanyaan singkat, dapat ${POLL_KOBAN} koban.`,
  start: 'Mulai',
  introBody: 'Kana dan N5 tetap gratis. Materi yang udah kamu buka tetap punyamu.',
  next: 'Lanjut',
  send: 'Kirim',
  step: (n: number, total: number) => `${n} dari ${total}`,
  feature: 'Mau fitur apa berikutnya?',
  features: {
    ngobrol: 'Latihan kaiwa sama kucing',
    pelafalan: 'Latihan pelafalan',
    n2: 'Materi N2',
    latsol: 'Latihan soal JLPT',
    'belum-tahu': 'Belum tahu',
    lainnya: 'Lainnya',
  } satisfies Record<PollFeature, string>,
  otherLabel: 'Fitur apa?',
  otherPlaceholder: 'Tulis singkat',
  price: 'Harga wajar per level (sekali bayar)?',
  prices: {
    lt25: '< Rp25 rb',
    '25-50': 'Rp25–50 rb',
    '50-75': 'Rp50–75 rb',
    gt75: '> Rp75 rb',
    gratis: 'Aku pakai yang gratis aja',
  } satisfies Record<PollPrice, string>,
  chat: 'Seberapa sering mau latihan kaiwa?',
  chats: {
    harian: 'Tiap hari',
    mingguan: 'Beberapa kali seminggu',
    sesekali: 'Sesekali',
    tidak: 'Nggak tertarik',
  } satisfies Record<PollChat, string>,
  note: 'Ada pesan?',
  notePlaceholder: 'Boleh kosong',
  thanks: 'Makasih! 🐾',
  reward: (n: number) => `+${n} koban`,
  closed: 'Polling udah ditutup. Makasih udah mau bantu! 🐾',
}

export type PollStrings = typeof id

const en: PollStrings = {
  cardTitle: 'Help atum pick what comes next?',
  cardBody: `Four quick questions, ${POLL_KOBAN} koban for you.`,
  start: 'Start',
  introBody: 'Kana and N5 stay free. Anything you’ve unlocked stays yours.',
  next: 'Next',
  send: 'Send',
  step: (n, total) => `${n} of ${total}`,
  feature: 'What feature do you want next?',
  features: {
    ngobrol: 'Conversation with the cats',
    pelafalan: 'Pronunciation practice',
    n2: 'N2 lessons',
    latsol: 'JLPT practice tests',
    'belum-tahu': 'Not sure yet',
    lainnya: 'Something else',
  },
  otherLabel: 'Which feature?',
  otherPlaceholder: 'Keep it short',
  price: 'Fair price per level (one-time)?',
  prices: {
    lt25: '< Rp25k',
    '25-50': 'Rp25–50k',
    '50-75': 'Rp50–75k',
    gt75: '> Rp75k',
    gratis: 'I’ll stick with the free part',
  },
  chat: 'How often would you practice conversation?',
  chats: {
    harian: 'Every day',
    mingguan: 'A few times a week',
    sesekali: 'Now and then',
    tidak: 'Not interested',
  },
  note: 'Anything to tell us?',
  notePlaceholder: 'Optional',
  thanks: 'Thanks! 🐾',
  reward: (n: number) => `+${n} koban`,
  closed: 'This poll has closed. Thanks for wanting to help! 🐾',
}

/** Label bahasa Indonesia untuk dasbor admin. */
export const pollTextId = id

export const pollText: PollStrings = localeService.locale === 'en' ? en : id
