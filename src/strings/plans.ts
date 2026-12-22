import { localeService } from '@/services/local/localeService'

/** Terpisah dari id.ts dan en.ts karena hanya dipakai halaman beli dan layar terkunci yang dimuat malas. */
const id = {
  title: 'Paket atum',
  lead: 'Buka semua Paw yang udah rilis. Kana dan Fukuoka tetap gratis.',
  passTitle: 'atum Pass',
  passNote: 'Sekali bayar, nggak diperpanjang otomatis. Progresmu tetap aman saat masanya habis.',
  months: (count: number) => `${count} bulan`,
  manekiTitle: 'Maneki',
  manekiNote: (slots: number) => `Sekali bayar, buat selamanya. Ada ${slots} slot.`,
  forever: 'Selamanya',
  price: (amount: number) => `Rp${amount.toLocaleString('id-ID')}`,
  soon: 'Segera dibuka',
  activeUntil: (at: number) =>
    `Pass kamu aktif sampai ${new Date(at).toLocaleDateString('id-ID', { dateStyle: 'long' })}.`,
  activeForever: 'Paket kamu aktif selamanya.',
  lockedTitle: 'Lanjutannya ada di atum Pass',
  lockedBody:
    'Kana dan Fukuoka tetap gratis. Paw yang udah kamu selesaikan juga tetap bisa dibuka.',
  see: 'Lihat paket',
  signIn: 'Masuk ke akunku',
}

type PlanStrings = typeof id

const en: PlanStrings = {
  title: 'atum plans',
  lead: 'Open every Paw we’ve released. Kana and Fukuoka stay free.',
  passTitle: 'atum Pass',
  passNote: 'Pay once, no auto-renewal. Your progress stays safe when it ends.',
  months: (count) => (count === 1 ? '1 month' : `${count} months`),
  manekiTitle: 'Maneki',
  manekiNote: (slots) => `Pay once, keep it forever. ${slots} spots.`,
  forever: 'Forever',
  price: (amount) => `Rp${amount.toLocaleString('en-US')}`,
  soon: 'Opening soon',
  activeUntil: (at) =>
    `Your Pass is active until ${new Date(at).toLocaleDateString('en-US', { dateStyle: 'long' })}.`,
  activeForever: 'Your plan is active forever.',
  lockedTitle: 'The rest is in atum Pass',
  lockedBody: 'Kana and Fukuoka stay free. Paws you’ve finished stay open too.',
  see: 'See plans',
  signIn: 'Sign in to my account',
}

export const planTexts = localeService.locale === 'en' ? en : id
