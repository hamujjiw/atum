import { localeService } from '@/services/local/localeService'

/** Terpisah dari id.ts dan en.ts karena hanya dipakai halaman paket dan layar terkunci yang dimuat malas. */
const id = {
  title: 'Paket atum',
  link: 'Harga dan syarat',
  heroTitle: 'Buka semua kota, belajar sejauh yang kamu mau',
  free: 'Kana & Fukuoka tetap gratis, tanpa iklan',
  notYet:
    'Paket belum dijual. Sekarang semua materi yang udah rilis masih bisa dipakai gratis, dan tanggal mulainya kami kabarin dulu.',
  passTitle: 'Atum Pass',
  passLead: 'Buka N4 sampai N2 selama masa aktifnya.',
  passNote: 'Tanpa perpanjang otomatis. Progresmu tetap aman saat masanya habis.',
  months: (count: number) => `${count} bulan`,
  perMonth: (price: string) => `(cuma ${price}/bulan)`,
  manekiTitle: 'Maneki',
  manekiLead: 'Sekali bayar, buka selamanya.',
  slots: (count: number) => `${count} slot pertama`,
  perks: ['Akses N4 & N3 langsung aktif', 'Akses N2 begitu rilis', 'Kostum, lencana, & tag Maneki'],
  price: (amount: number) => `Rp${amount.toLocaleString('id-ID')}`,
  soon: 'Segera dibuka',
  activeUntil: (at: number) =>
    `Pass kamu aktif sampai ${new Date(at).toLocaleDateString('id-ID', { dateStyle: 'long' })}.`,
  activeForever: 'Paket kamu aktif selamanya.',
  termsTitle: 'Syarat pembelian',
  terms: [
    {
      title: 'Yang dibeli',
      body: 'Akses materi belajar digital di atum.pet untuk satu akun. Tidak ada barang yang dikirim.',
    },
    {
      title: 'Cara membeli',
      body: 'Masuk ke akun, pilih paket, lalu bayar di atum.pet. Akses terbuka setelah pembayaran diterima.',
    },
    {
      title: 'Harga',
      body: 'Semua harga dalam rupiah dan dibayar satu kali.',
    },
    {
      title: 'Pengembalian dana',
      body: 'Dana dikembalikan penuh kalau pembayaran tercatat dua kali, atau akses tidak terbuka dan tidak bisa diperbaiki. Laporkan paling lambat 7 hari setelah membayar. Di luar itu, pembelian tidak bisa dikembalikan karena aksesnya langsung terbuka.',
    },
  ],
  contactTitle: 'Butuh bantuan?',
  lockedTitle: 'Lanjutannya ada di Atum Pass',
  lockedBody:
    'Kana dan Fukuoka tetap gratis. Paw yang udah kamu selesaikan juga tetap bisa dibuka.',
  see: 'Lihat paket',
  signIn: 'Masuk ke akunku',
}

type PlanStrings = typeof id

const en: PlanStrings = {
  title: 'atum plans',
  link: 'Pricing and terms',
  heroTitle: 'Open every city, go as far as you like',
  free: 'Kana & Fukuoka stay free, no ads',
  notYet:
    'Plans aren’t on sale yet. Everything we’ve released is still free to use, and we’ll let you know the start date first.',
  passTitle: 'Atum Pass',
  passLead: 'Opens N4 through N2 while it’s active.',
  passNote: 'No auto-renewal. Your progress stays safe when it ends.',
  months: (count) => (count === 1 ? '1 month' : `${count} months`),
  perMonth: (price) => `(just ${price}/month)`,
  manekiTitle: 'Maneki',
  manekiLead: 'Pay once, unlock forever.',
  slots: (count) => `First ${count} slots`,
  perks: ['Instant access to N4 & N3', 'N2 access on release', 'Maneki costume, badge, & tag'],
  price: (amount) => `Rp${amount.toLocaleString('en-US')}`,
  soon: 'Opening soon',
  activeUntil: (at) =>
    `Your Pass is active until ${new Date(at).toLocaleDateString('en-US', { dateStyle: 'long' })}.`,
  activeForever: 'Your plan is active forever.',
  termsTitle: 'Purchase terms',
  terms: [
    {
      title: 'What you buy',
      body: 'Access to digital learning material on atum.pet for one account. Nothing is shipped.',
    },
    {
      title: 'How to buy',
      body: 'Sign in, choose a plan, then pay on atum.pet. Access opens once the payment is received.',
    },
    {
      title: 'Price',
      body: 'All prices are in Indonesian rupiah and paid once.',
    },
    {
      title: 'Refunds',
      body: 'You get a full refund if you were charged twice, or if access doesn’t open and we can’t fix it. Report it within 7 days of paying. Other purchases can’t be refunded because access opens right away.',
    },
  ],
  contactTitle: 'Need help?',
  lockedTitle: 'The rest is in Atum Pass',
  lockedBody: 'Kana and Fukuoka stay free. Paws you’ve finished stay open too.',
  see: 'See plans',
  signIn: 'Sign in to my account',
}

export const planTexts = localeService.locale === 'en' ? en : id
