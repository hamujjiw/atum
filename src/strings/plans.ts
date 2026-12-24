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
  next: 'Lanjut',
  date: (at: number) => new Date(at).toLocaleDateString('id-ID', { dateStyle: 'long' }),
  activeUntil: (at: number) =>
    `Pass kamu aktif sampai ${new Date(at).toLocaleDateString('id-ID', { dateStyle: 'long' })}.`,
  activeForever: 'Paket kamu aktif selamanya.',
  termsTitle: 'Syarat pembelian',
  terms: [
    {
      title: 'Penjual',
      body: 'atum, usaha perorangan di Indonesia yang mengelola atum.pet. Kontak: halo@atum.pet.',
    },
    {
      title: 'Yang dibeli',
      body: 'Akses materi belajar digital di atum untuk satu akun. Tidak ada barang yang dikirim, dan akses tidak bisa dipindahkan ke akun lain.',
    },
    {
      title: 'Masa aktif',
      body: 'Atum Pass aktif 1, 3, atau 12 bulan dan tidak diperpanjang otomatis. Pass baru menyambung Pass yang masih aktif. Maneki aktif selama atum berjalan. Kalau atum akan berhenti, pembeli dikabari lewat email paling lambat 60 hari sebelumnya.',
    },
    {
      title: 'Harga dan pembayaran',
      body: 'Harga dalam rupiah dan dibayar satu kali. Pembayaran diproses oleh DOKU. Akses terbuka setelah pembayaran diterima, dan bukti pembelian tersimpan di akun.',
    },
    {
      title: 'Pembatalan',
      body: 'Tagihan yang belum dibayar batal sendiri setelah 60 menit.',
    },
    {
      title: 'Pengembalian dana',
      body: 'Dana dikembalikan penuh tanpa perlu alasan kalau diminta paling lambat 7 hari setelah membayar, sekali untuk tiap akun. Kalau pembayaran tercatat dua kali atau akses tidak terbuka, dana selalu dikembalikan penuh. Kirim nomor pembelian ke halo@atum.pet. Permintaan diproses paling lama 7 hari kerja, lalu paketnya berhenti aktif.',
    },
    {
      title: 'Pembeli di bawah 18 tahun',
      body: 'Pembelian perlu izin orang tua atau wali. Dengan menyetujui syarat ini, pembeli menyatakan izinnya sudah ada.',
    },
    {
      title: 'Perubahan syarat',
      body: 'Yang berlaku adalah syarat yang disetujui saat membeli. Perubahan setelahnya tidak mengurangi hak yang sudah dibeli.',
    },
    {
      title: 'Keluhan dan sengketa',
      body: 'Keluhan dikirim ke halo@atum.pet dan diselesaikan lebih dulu secara musyawarah. Kalau tidak selesai, berlaku hukum Indonesia, termasuk penyelesaian lewat Badan Penyelesaian Sengketa Konsumen.',
    },
  ],
  termsSince: 'Berlaku sejak 25 Desember 2026',
  checkout: {
    title: 'Cek pesanan',
    plan: 'Paket',
    active: 'Aktif',
    until: (at: number) =>
      `Sampai ${new Date(at).toLocaleDateString('id-ID', { dateStyle: 'long' })}`,
    forever: 'Selama atum berjalan',
    account: 'Akun',
    total: 'Total',
    agree: ['Aku setuju dengan ', 'syarat pembelian', '.'],
    pay: (price: string) => `Bayar ${price}`,
    note: 'Dibayar lewat DOKU. Uang bisa kembali dalam 7 hari.',
    errors: {
      'already lifetime': 'Akun kamu udah punya Maneki.',
      'slots full': 'Slot Maneki udah habis.',
      'slots held': 'Slot terakhir lagi dibayar orang lain. Coba lagi sejam lagi.',
      'too many': 'Kebanyakan percobaan. Coba lagi sejam lagi.',
      'shop closed': 'Paket belum dijual.',
      other: 'Halaman bayarnya belum bisa dibuka. Uangmu belum terpotong, coba lagi sebentar.',
    },
  },
  done: {
    waiting: 'Pembayaran sedang diproses',
    waitingBody: 'Biasanya beres kurang dari semenit.',
    late: 'Pembayaranmu belum masuk',
    lateBody:
      'Kalau udah bayar, tunggu sebentar lalu cek lagi. Paketmu aktif sendiri begitu masuk.',
    check: 'Cek lagi',
    paid: 'Pembayaran berhasil!',
    paidBody: 'Paketmu udah aktif. Makasih, ya!',
    start: 'Mulai belajar',
    attention: 'Uangmu kami kembalikan',
    attentionBody:
      'Pembayaranmu masuk, tapi paketnya nggak bisa diaktifin. Kirim nomor ini ke kami, ya.',
    refunded: 'Uangmu udah dikembalikan',
    refundedBody: 'Paket dari pembelian ini udah nggak aktif.',
    write: 'Kirim email',
    elsewhere: 'Pembayaranmu lagi diproses',
    elsewhereBody: 'Buka lagi atum di tempat kamu masuk tadi. Paketmu aktif sendiri.',
  },
  history: {
    title: 'Riwayat pembelian',
    empty: 'Belum ada pembelian.',
    failed: 'Riwayatnya belum bisa dimuat.',
    retry: 'Coba lagi',
    status: {
      pending: 'Belum dibayar',
      paid: 'Berhasil',
      attention: 'Perlu dikembalikan',
      refunded: 'Dikembalikan',
    },
    processing: 'Sedang diproses',
    pay: 'Lanjut bayar',
    refund: 'Minta uang kembali',
    refundUntil: (at: number) =>
      `sampai ${new Date(at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`,
    refundSubject: (invoice: string) => `Pengembalian dana ${invoice}`,
    contact: 'Hubungi atum',
  },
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
  next: 'Continue',
  date: (at) => new Date(at).toLocaleDateString('en-US', { dateStyle: 'long' }),
  activeUntil: (at) =>
    `Your Pass is active until ${new Date(at).toLocaleDateString('en-US', { dateStyle: 'long' })}.`,
  activeForever: 'Your plan is active forever.',
  termsTitle: 'Purchase terms',
  terms: [
    {
      title: 'Seller',
      body: 'atum, a sole proprietor in Indonesia that runs atum.pet. Contact: halo@atum.pet.',
    },
    {
      title: 'What you buy',
      body: 'Access to digital learning material on atum for one account. Nothing is shipped, and access can’t be moved to another account.',
    },
    {
      title: 'Active period',
      body: 'Atum Pass is active for 1, 3, or 12 months and doesn’t renew automatically. A new Pass starts after the one you still have. Maneki is active for as long as atum runs. If atum is going to close, buyers are told by email at least 60 days before.',
    },
    {
      title: 'Price and payment',
      body: 'Prices are in Indonesian rupiah and paid once. Payments are processed by DOKU. Access opens once the payment is received, and your receipt is kept in your account.',
    },
    {
      title: 'Cancelling',
      body: 'An unpaid bill cancels itself after 60 minutes.',
    },
    {
      title: 'Refunds',
      body: 'You get a full refund, no reason needed, if you ask within 7 days of paying, once per account. If you were charged twice or access doesn’t open, you always get a full refund. Send your purchase number to halo@atum.pet. Requests are handled within 7 business days, then the plan stops.',
    },
    {
      title: 'Buyers under 18',
      body: 'Buying needs permission from a parent or guardian. By agreeing to these terms, the buyer confirms they have it.',
    },
    {
      title: 'Changes to these terms',
      body: 'The terms you agreed to when buying are the ones that apply. Later changes don’t reduce what you already bought.',
    },
    {
      title: 'Complaints and disputes',
      body: 'Send complaints to halo@atum.pet so we can settle them together first. If that doesn’t work, Indonesian law applies, including through the Consumer Dispute Settlement Agency (BPSK).',
    },
  ],
  termsSince: 'In effect since December 25, 2026',
  checkout: {
    title: 'Check your order',
    plan: 'Plan',
    active: 'Active',
    until: (at) => `Until ${new Date(at).toLocaleDateString('en-US', { dateStyle: 'long' })}`,
    forever: 'As long as atum runs',
    account: 'Account',
    total: 'Total',
    agree: ['I agree to the ', 'purchase terms', '.'],
    pay: (price) => `Pay ${price}`,
    note: 'Paid through DOKU. Refundable within 7 days.',
    errors: {
      'already lifetime': 'Your account already has Maneki.',
      'slots full': 'All Maneki slots are taken.',
      'slots held': 'Someone is paying for the last slot. Try again in an hour.',
      'too many': 'Too many tries. Try again in an hour.',
      'shop closed': 'Plans aren’t on sale yet.',
      other: 'The payment page couldn’t open. You haven’t been charged, so try again in a bit.',
    },
  },
  done: {
    waiting: 'Processing your payment',
    waitingBody: 'It usually takes less than a minute.',
    late: 'Your payment isn’t in yet',
    lateBody: 'If you already paid, wait a moment and check again. Your plan opens by itself.',
    check: 'Check again',
    paid: 'Payment successful!',
    paidBody: 'Your plan is active. Thank you!',
    start: 'Start learning',
    attention: 'We’ll refund you',
    attentionBody:
      'Your payment came through, but the plan couldn’t open. Please send us this number.',
    refunded: 'You’ve been refunded',
    refundedBody: 'The plan from this purchase is no longer active.',
    write: 'Send an email',
    elsewhere: 'Your payment is going through',
    elsewhereBody: 'Go back to where you signed in to atum. Your plan opens by itself.',
  },
  history: {
    title: 'Purchase history',
    empty: 'No purchases yet.',
    failed: 'Your history couldn’t load.',
    retry: 'Try again',
    status: {
      pending: 'Not paid',
      paid: 'Successful',
      attention: 'To be refunded',
      refunded: 'Refunded',
    },
    processing: 'Processing',
    pay: 'Finish paying',
    refund: 'Ask for a refund',
    refundUntil: (at) =>
      `until ${new Date(at).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}`,
    refundSubject: (invoice) => `Refund ${invoice}`,
    contact: 'Contact atum',
  },
  lockedTitle: 'The rest is in Atum Pass',
  lockedBody: 'Kana and Fukuoka stay free. Paws you’ve finished stay open too.',
  see: 'See plans',
  signIn: 'Sign in to my account',
}

export const planTexts = localeService.locale === 'en' ? en : id
