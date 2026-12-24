/**
 * Judul tab dan hasil pencarian per halaman publik. Dibaca aplikasi (judul tab) dan vite.config.ts (HTML per halaman
 * dan sitemap.xml), jadi berkas ini tidak boleh mengimpor apa pun.
 */
export const homeTitle = {
  id: 'atum: Belajar Bahasa Jepang dari Nol sampai N3',
  en: 'atum: Learn Japanese from Zero to N3',
}

export const pageTitles: Record<string, { id: string; en: string }> = {
  '/tentang': { id: 'Tentang atum, aplikasi belajar bahasa Jepang', en: 'About atum' },
  '/buku-paw': { id: 'Buku Paw: PDF belajar bahasa Jepang N5 sampai N3', en: 'Paw Books' },
  '/buku-jft': { id: 'Buku JFT: PDF bahasa Jepang untuk JFT-Basic', en: 'JFT Books' },
  '/beli': { id: 'Harga paket atum', en: 'atum plans and prices' },
  '/tentang/sumber': { id: 'Sumber materi dan lisensi atum', en: 'atum sources and licenses' },
  '/tentang/privasi': { id: 'Privasi di atum', en: 'Privacy at atum' },
  '/tentang/syarat': { id: 'Syarat pembelian atum', en: 'atum purchase terms' },
}

/** Hanya dipakai saat build. Deskripsi beranda ada di index.html. */
export const pageDescriptions: Record<string, string> = {
  '/tentang':
    'atum adalah aplikasi belajar bahasa Jepang berbahasa Indonesia, dari hiragana dan katakana sampai JLPT N3. Kana dan kota pertama gratis selamanya, tanpa iklan.',
  '/buku-paw':
    '168 buku PDF bahasa Jepang N5, N4, dan N3: kosakata, pola kalimat, latihan, dan audionya. Bisa diunduh dan dicetak.',
  '/buku-jft':
    '16 bab PDF bahasa Jepang untuk JFT-Basic: tempat kerja, urusan di luar, dan sehari-hari, lengkap dengan audio dan soal latihan.',
  '/beli': 'Harga Atum Pass dan Maneki. Kana dan Fukuoka tetap gratis selamanya, tanpa iklan.',
  '/tentang/sumber': 'Sumber materi, gambar, suara, dan perangkat lunak yang dipakai atum.',
  '/tentang/privasi': 'Data apa yang disimpan atum, untuk apa, dan cara menghapusnya.',
  '/tentang/syarat': 'Syarat pembelian paket atum, pengembalian dana, dan kontak.',
}
