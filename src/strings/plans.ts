import { N2_RELEASED } from '@/domain/city'
import { localeService } from '@/services/local/localeService'

// Sesudah N2 rilis janjinya jadi akses langsung.
const idAccess = N2_RELEASED
  ? ['Akses N4, N3, & N2 langsung aktif', 'Semua simulasi & Buku Paw']
  : ['Akses N4 & N3 langsung aktif', 'Akses N2 begitu rilis']
const enAccess = N2_RELEASED
  ? ['Instant access to N4, N3, & N2', 'Every simulation & Paw Book']
  : ['Instant access to N4 & N3', 'N2 access on release']

/** Terpisah dari id.ts dan en.ts karena hanya dipakai halaman paket dan layar terkunci yang dimuat malas. */
const id = {
  title: 'Paket atum',
  link: 'Harga paket',
  heroTitle: 'Buka semua kota',
  free: 'Kana & Fukuoka tetap gratis, tanpa iklan',
  stillFree: 'Masih gratis, paket belum dibuka',
  notYet: 'Paket belum dijual',
  notYetBody: 'Semua materi yang udah rilis masih gratis. Tanggal mulainya kami kabarin dulu.',
  passTitle: 'Atum Pass',
  passPerks: [...idAccess, 'Tanpa perpanjang otomatis'],
  choose: 'Pilih paket',
  months: (count: number) => `${count} bulan`,
  passMonths: (count: number) => `Pass ${count} bulan`,
  snack: 'Seharga snack kucing',
  manekiTitle: 'Maneki',
  manekiNote: 'Sekali bayar, selamanya',
  slotsLeft: (left: number, slots: number) => `Sisa ${left} dari ${slots} slot`,
  slotsAll: (slots: number) => `Cuma ${slots} slot`,
  slotsFull: 'Slot habis',
  includes: (plan: string) => `Yang kamu dapat di ${plan}`,
  perks: [...idAccess, 'Kostum, lencana, & tag Maneki'],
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
  lockedTitle: 'Lanjutannya ada di Atum Pass',
  lockedBody:
    'Kana dan Fukuoka tetap gratis. Paw yang udah kamu selesaikan juga tetap bisa dibuka.',
  see: 'Lihat paket',
  signIn: 'Masuk ke akunku',
}

type PlanStrings = typeof id

const en: PlanStrings = {
  title: 'atum plans',
  link: 'Pricing',
  heroTitle: 'Open every city',
  free: 'Kana & Fukuoka stay free, no ads',
  stillFree: 'Still free, plans aren’t open yet',
  notYet: 'Plans aren’t on sale yet',
  notYetBody: 'Everything we’ve released is still free. We’ll let you know the start date first.',
  passTitle: 'Atum Pass',
  passPerks: [...enAccess, 'No auto-renewal'],
  choose: 'Choose a plan',
  months: (count) => (count === 1 ? '1 month' : `${count} months`),
  passMonths: (count) => (count === 1 ? '1-month Pass' : `${count}-month Pass`),
  snack: 'The price of cat treats',
  manekiTitle: 'Maneki',
  manekiNote: 'Pay once, keep forever',
  slotsLeft: (left, slots) => `${left} of ${slots} slots left`,
  slotsAll: (slots) => `Only ${slots} slots`,
  slotsFull: 'All slots taken',
  includes: (plan) => `What you get with ${plan}`,
  perks: [...enAccess, 'Maneki costume, badge, & tag'],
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
  lockedTitle: 'The rest is in Atum Pass',
  lockedBody: 'Kana and Fukuoka stay free. Paws you’ve finished stay open too.',
  see: 'See plans',
  signIn: 'Sign in to my account',
}

export const planTexts = localeService.locale === 'en' ? en : id
