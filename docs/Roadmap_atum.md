# Roadmap atum

Disusun 25 Oktober 2026 dari diskusi perencanaan. Dokumen hidup: coret, ubah, dan tandai yang sudah selesai.

## Arah besar

atum diseriusi, bukan lagi proyek portofolio:

- Domain dan hosting yang proper.
- Kurikulum sampai **seluruh** seri Minna no Nihongo (tingkat dasar dan menengah).
- Rilis di App Store dan Play Store.
- Pemasukan bertahap yang adil: nilai dulu, baru bayar.

## Keputusan yang sudah diambil

| Topik | Keputusan |
| --- | --- |
| Pengganti kata "dunia" | **Kota**. Setiap buku jadi satu kota yang dijelajahi kucingmu. |
| Pindah kota | Lewat tes yang **tidak mudah** ("tiket kereta"), atau dengan menamatkan kota sebelumnya. |
| Kanji dan kata | Ikut terbagi per kota (tab Huruf dan tab Kata punya bagian per kota). |
| Urutan kerja | Kanji keluar dari beta dulu, baru Kota 2 (Kota 2 butuh jauh lebih banyak kanji). |
| Inti belajar | Tetap **gratis** sampai nilainya terbukti, termasuk saat rilis mobile. |
| Pemasukan pertama | **Feed Atum** (dukungan berbayar dengan balasan kosmetik) dan kostum eksklusif. Pelajaran tidak dikunci. |
| Model berikutnya | **Tiket kota** (bayar sekali per kota) setelah Kota 2 selesai dan angka retensi bagus. Langganan hanya kalau nanti ada nilai yang terus berjalan. |
| Klaim ke publik | Tidak menjanjikan lulus JLPT atau JFT. Nama Minna no Nihongo bukan judul iklan. |

## Keputusan yang masih terbuka

1. **Nama kota:** kota sungguhan (Tokyo, Osaka, ...) atau kota fiksi khas atum (mis. Hajime-machi, Tsuzuki-machi)?
2. **Tampilan kota di peta:** peta terpisah dengan tombol pindah kota, atau bersambung?
3. **Ukuran unit:** tetap pola sekarang (25 bab jadi 16 paw) atau **1 bab = 1 paw** supaya cocok dengan bab di kelas? Kalau 1 bab = 1 paw, apakah Kota 1 ikut disusun ulang (progres direset) atau mulai dari Kota 2 saja?
4. **Kucing setelah Lv 33** (bentuk dewasa mentok): bentuk keenam, aksesori, atau "prestise"?
5. **Tes penempatan:** boleh langsung menempatkan pengguna di Kota 2?
6. **Hosting:** pindah ke Cloudflare Pages (disarankan) atau tetap Vercel?
7. **Harga** Feed Atum dan tiket kota (angka di bawah masih contoh).

## Perkiraan isi sampai tamat

Perkiraan dari pola sekarang; angka pasti setelah pemetaan tiap buku dibuat.

| Kota | Buku | Bab | Paw | Sesi |
| --- | --- | --- | --- | --- |
| 1 | Shokyu I | 1–25 | 16 (sudah jadi) | 192 |
| 2 | Shokyu II | 26–50 | 16–20 | 192–240 |
| 3 | Chukyu I | 1–12 | sekitar 12 | sekitar 144 |
| 4 | Chukyu II | 13–24 | sekitar 12 | sekitar 144 |
| **Total** |  |  | **sekitar 56–60** | **sekitar 670–720** |

Sekitar 3.000 kata, 650 kanji, dan 8.000 soal. Dengan satu sesi sehari, kira-kira 2 tahun sampai tamat. Kalau 1 bab = 1 paw, totalnya sekitar 74 paw.

Di materi promosi, tonjolkan jumlah pelajaran atau sesi (mis. "670+ sesi"), bukan jumlah paw.

---

## Fase 0: Infrastruktur

- [ ] Pindah hosting ke **Cloudflare Pages** (gratis, boleh komersial, bandwidth statis tidak dibatasi), atau tetap di Vercel lalu Pro begitu ada pemasukan.
- [ ] Beli dan pasang **atum.pet** (tersedia di Vercel: US$19,99 tahun pertama, US$16,12 per tahun; cek juga harga Cloudflare).
- [ ] Supabase: Site URL `https://atum.pet`, tambah `https://atum.pet/**` di Redirect URLs (alamat lama tetap selama peralihan).
- [ ] Google Cloud OAuth: origin `https://atum.pet`, redirect `https://atum.pet/masuk/lanjut`, authorized domain dan tautan privasi di consent screen.
- [ ] Ganti Vercel Web Analytics dengan Cloudflare Web Analytics (kalau pindah), perbarui halaman Privasi.
- [ ] Cache permanen untuk berkas `/assets/` (nama berkas sudah memuat sidik isi).
- [ ] Kompres ulang paket suara dengan bitrate lebih rendah (`npm run voice`), cek dengan telinga.
- [ ] Backup terjadwal tabel Supabase (mis. GitHub Actions), karena paket gratis tanpa backup otomatis.
- [ ] Alihkan `atumu.vercel.app` ke atum.pet setelah semuanya jalan.
- [ ] Perbarui `CLAUDE.md` (deploy, analytics, Supabase) dan alamat di video promo.

Catatan: progres tamu tersimpan per alamat, jadi tamu mulai dari nol di atum.pet. Pengguna berakun aman (cukup login ulang).

## Fase 1: Kanji keluar dari beta

- [ ] K1. Data goresan KanjiVG untuk 75 kanji yang ada.
- [ ] K2. Menulis kanji (L08): penilaian lebih longgar untuk goresan banyak, mode dipandu dan dari ingatan.
- [ ] K3. Suara bacaan lewat kata contoh (mis. 学 lewat がっこう), supaya kanji tidak bisu.
- [ ] K4. Soal baru: pilih bacaan dalam kalimat, susun kata dari kanji, pasangkan kanji dan bacaan.
- [ ] K5. Furigana disembunyikan untuk kanji yang sudah dikuasai (seperti romaji).
- [ ] K6. Lepas label BETA setelah dites.

## Fase 2: Struktur Kota

- [ ] Layar pilih atau pindah kota (kartu per kota, progres, kota terkunci dengan gambar tiket).
- [ ] Id unit per kota yang tidak bentrok (mis. `k2-u1`). Menambah kota **tidak boleh** mereset progres (jangan menaikkan `CURRICULUM_VERSION`).
- [ ] Tes tiket ke kota berikutnya: sekitar 40 soal dari semua tahap, banyak soal tanpa bantuan, ada mengetik dan cara baca kanji, lulus 85%, jeda 24 jam kalau gagal.
- [ ] Animasi pindah kota (kucing menarik koper, naik kereta, tiba).
- [ ] Tab Huruf dan tab Kata dibagi per kota.

## Fase 3: Kota 2 (Shokyu II, bab 26–50)

- [ ] `docs/Pemetaan_MNN2_atum.md`: bab ke tahap dan unit, pola sebagai pusat.
- [ ] Generator `tools/content-generator/mnn2/` meniru `mnn1/`.
- [ ] Konten tahap demi tahap: bentuk biasa, ～んです, potensial, ajakan (意向形), pasif, kausatif, keigo. Setiap tahap: obrolan kucing, terjemahan Inggris, suara, ujian tahap.
- [ ] Kanji Kota 2 (total sampai sekitar 300).
- [ ] 24 kostum baru (3 per tahap).
- [ ] Pertumbuhan kucing setelah Lv 33.
- [ ] Pos tes penempatan untuk Kota 2 (kalau diputuskan boleh).

## Fase 4: Kualitas

- [ ] Tinjauan konten Kota 1 oleh guru atau penutur asli (penting sebelum berbayar).
- [ ] Variasi soal dan pengulangan yang lebih pintar di dalam sesi.
- [ ] Pantau angka: retensi hari ke-1, ke-7, ke-30; berapa yang menamatkan Unit 1; unit tempat orang berhenti.
- [ ] Tanya pengguna langsung: apa yang membantu, mau bayar berapa.
- [ ] Sisa kecil: furigana terpotong di tombol pilihan.

## Fase 5: Aplikasi mobile

- [ ] Bungkus dengan **Capacitor** (kode React tetap).
- [ ] Fitur native supaya lolos review Apple: notifikasi pengingat streak, suara offline, getar di iPhone.
- [ ] Akun developer: Apple US$99 per tahun, Google US$25 sekali.
- [ ] TestFlight dan tes internal Play Store, lalu rilis publik.
- [ ] Judul, kata kunci, dan screenshot toko aplikasi.

## Fase 6: Pemasukan pertama

- [ ] **Feed Atum** (contoh tingkat):
  - 🐟 Ikan kering (Rp15 ribu): animasi makan sesuai kepribadian, ごちそうさまでした！, lencana Pendukung.
  - 🍙 Onigiri (Rp35 ribu): + kostum eksklusif pendukung.
  - 🍱 Bento (Rp75 ribu): + bingkai emas kartu kucing, nama di halaman Terima kasih (opsional).
  - Kucing tidak pernah sedih atau kelaparan kalau tidak diberi makan.
- [ ] Sistem pembelian: RevenueCat (Apple dan Google), payment gateway web (Midtrans atau Xendit, QRIS dan e-wallet).
- [ ] Hosting komersial: Cloudflare Pages tetap gratis; kalau masih Vercel, wajib Pro.
- [ ] Legal: perbarui Privasi, tambah Syarat Layanan, cek kewajiban PSE (Komdigi), konsultasi soal pemakaian nama Minna no Nihongo.
- [ ] Ubah teks "Gratis sepenuhnya, tanpa langganan" (aplikasi dan video promo) dan beri tahu pengguna lama.

## Fase 7: Tiket kota

- [ ] Mulai setelah Kota 2 selesai dan sinyal nilai terlihat (retensi bagus, pengguna merasa terbantu, ada yang mau bayar).
- [ ] Kota 1 gratis. Kota berikutnya: lulus tes tiket (gratis) atau beli tiket sekali bayar (contoh Rp49–99 ribu), akses selamanya.
- [ ] Langganan hanya kalau ada nilai yang terus berjalan (kota baru rutin, obrolan lebih bebas, latihan tanpa batas, statistik mendalam).

## Fase 8: Kota 3 dan 4 (Chukyu I dan II)

- [ ] Jenis soal baru: bacaan panjang, pemahaman teks, dengar percakapan panjang.
- [ ] Kanji sampai sekitar 650, furigana bertahap.
- [ ] Perencanaan suara (klip jauh lebih banyak, ukuran paket).

---

## Marketing (jalan paralel)

**Sasaran:** calon pekerja dan peserta magang ke Jepang (Tokutei Ginou, LPK); pelajar dan mahasiswa yang kursus; penggemar anime dan budaya Jepang.

**Saluran:**

- TikTok, Reels, Shorts rutin dari alat video promo (`tools/promo-video`): kata sehari bareng Atum, kepribadian keempat kucing, Feed Atum.
- Komunitas: grup WhatsApp dan Telegram pelajar, klub Jepang kampus, kerja sama LPK dan tempat kursus.
- Ajak teman: dua-duanya dapat kostum eksklusif.
- Toko aplikasi (ASO) dan halaman atum.pet yang bisa ditemukan di Google.

**Pesan utama:** teman belajar yang mengikuti urutan buku di kelasmu, ditemani kucing yang tumbuh bersamamu.

## Biaya rutin

| Pos | Sekarang | Setelah rilis mobile |
| --- | --- | --- |
| Domain atum.pet | sekitar US$16–20 per tahun | sama |
| Hosting | Cloudflare Pages gratis (atau Vercel Pro sekitar US$20 per bulan kalau komersial) | sama |
| Supabase | gratis | gratis; Pro sekitar US$25 per bulan kalau butuh backup otomatis atau sudah ramai |
| Apple Developer | – | US$99 per tahun |
| Google Play | – | US$25 sekali |

## Usulan minggu depan

1. Putuskan keputusan terbuka nomor 1, 3, dan 6.
2. Fase 0: hosting, domain, cache.
3. Fase 1: K1 sampai K5.
4. Mulai Fase 2 dan dokumen pemetaan Kota 2.
