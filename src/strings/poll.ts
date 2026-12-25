import type { PollChat, PollFeature, PollPrice } from '@/domain/poll'

/** Label polling "langkah berikutnya" untuk hasilnya di Dashboard admin. */
export const pollTextId = {
  feature: 'Mau fitur apa berikutnya?',
  features: {
    ngobrol: 'Latihan kaiwa sama kucing',
    pelafalan: 'Latihan pelafalan',
    n2: 'Materi N2',
    latsol: 'Latihan soal JLPT',
    'belum-tahu': 'Belum tahu',
    lainnya: 'Lainnya',
  } satisfies Record<PollFeature, string>,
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
}
