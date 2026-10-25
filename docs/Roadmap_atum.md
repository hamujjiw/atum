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
| Hosting | **Cloudflare Pages** untuk situs dan **R2** untuk paket suara. Supabase tetap untuk akun dan progres (D1 baru dipertimbangkan kalau Supabase sesak). |
| Domain | **atum.pet** dibeli di Cloudflare Registrar (US$20,20 per tahun, perpanjangan otomatis). Pengguna dipindah sekali, langsung dari `atumu.vercel.app` ke atum.pet, tanpa singgah di `.pages.dev`. |
| Biaya rutin web | Hanya domain, selama inti belajar gratis. |
| Email | Tiga alamat: `noreply@` (sistem), `dukungan@` (pengguna), `halo@` (umum). Satu kotak masuk dulu. |
| Akun konten otomatis | Dijalankan setelah atum matang (sekitar rilis mobile), bukan sekarang. |

## Keputusan yang masih terbuka

1. **Nama kota:** kota sungguhan (Tokyo, Osaka, ...) atau kota fiksi khas atum (mis. Hajime-machi, Tsuzuki-machi)?
2. **Tampilan kota di peta:** peta terpisah dengan tombol pindah kota, atau bersambung?
3. **Ukuran unit:** tetap pola sekarang (25 bab jadi 16 paw) atau **1 bab = 1 paw** supaya cocok dengan bab di kelas? Kalau 1 bab = 1 paw, apakah Kota 1 ikut disusun ulang (progres direset) atau mulai dari Kota 2 saja?
4. **Kucing setelah Lv 33** (bentuk dewasa mentok): bentuk keenam, aksesori, atau "prestise"?
5. **Tes penempatan:** boleh langsung menempatkan pengguna di Kota 2?
6. **Harga** Feed Atum dan tiket kota (angka di bawah masih contoh).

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

## Fase 0: Infrastruktur, identitas, dan keamanan

**Hosting dan domain**

- [ ] Beli **atum.pet** di Cloudflare Registrar dengan data pemilik asli (WHOIS privacy otomatis), perpanjangan otomatis menyala.
- [ ] Sambungkan repo ke **Cloudflare Pages**, isi variabel `VITE_SUPABASE_*` dan `VITE_GOOGLE_CLIENT_ID`, tes dulu di alamat `.pages.dev` (login Google, sinkron, suara). Selama tes, alamat `.pages.dev` ditambahkan sementara ke Supabase dan Google OAuth.
- [ ] Pasang atum.pet di Pages.
- [ ] Supabase: Site URL `https://atum.pet`, tambah `https://atum.pet/**` di Redirect URLs (alamat lama tetap selama peralihan).
- [ ] Ganti Vercel Web Analytics dengan Cloudflare Web Analytics, perbarui halaman Privasi.
- [ ] Cache permanen untuk berkas `/assets/` (nama berkas sudah memuat sidik isi).
- [ ] Pindahkan paket suara ke **R2** di `suara.atum.pet` (bandwidth keluar gratis). Sebelum itu, paket tetap ikut di Pages (tiap berkas di bawah 25 MB).
- [ ] Kompres ulang paket suara dengan bitrate lebih rendah (`npm run voice`), cek dengan telinga.
- [ ] Backup terjadwal tabel Supabase (mis. GitHub Actions), karena paket gratis tanpa backup otomatis.
- [ ] Alihkan `atumu.vercel.app` ke atum.pet setelah semuanya jalan, lalu hapus alamat lama dari Supabase dan Google OAuth setelah masa peralihan.
- [ ] Perbarui `CLAUDE.md` (deploy, analytics, Supabase) dan alamat di video promo.

Catatan: tamu hanya bisa sampai tes penempatan dan satu pelajaran gratis, jadi yang hilang saat pindah alamat sedikit. Pengguna berakun cukup login ulang; pengaturan per perangkat (bahasa, tema, suara, furigana) kembali ke bawaan.

**Login Google atas nama atum** (sekarang halaman Google masih menampilkan `izppmdbtoqopmocrkvfv.supabase.co`)

- [ ] Google Cloud OAuth client: JavaScript origin `https://atum.pet`, redirect `https://atum.pet/masuk/lanjut`.
- [ ] Consent screen: nama **atum**, logo paw, tautan beranda dan Privasi, authorized domain `atum.pet`, email dukungan `dukungan@atum.pet`. Ajukan verifikasi brand supaya logo tampil.
- [ ] Supabase › Authentication › Providers › Google: Client ID terdaftar (dan di Authorized Client IDs kalau ada), supaya token langsung dari Google diterima.
- [ ] Isi `VITE_GOOGLE_CLIENT_ID` di Cloudflare Pages. Jalur langsungnya sudah ada di `src/services/supabase/google.ts`.

**Email**

- [ ] **Cloudflare Email Routing**: `halo@`, `dukungan@` diteruskan ke Gmail (gratis).
- [ ] Mengirim sebagai @atum.pet: Zoho Mail gratis, atau Gmail "Kirim sebagai" lewat SMTP gratis (Brevo atau Resend). Google Workspace (sekitar US$7 per bulan) belum perlu.
- [ ] **SMTP sendiri di Supabase** (mis. Resend) dengan pengirim `noreply@atum.pet`. Pengirim bawaan Supabase dibatasi beberapa email per jam dan tidak atas nama atum. Sekalian tulis ulang isi email dengan gaya atum.

Kegunaan email:

- Otomatis (`noreply@`): konfirmasi akun (sudah ada), **lupa kata sandi (belum ada, penting sebelum ramai)**, ganti alamat email, konfirmasi hapus akun, bukti pembayaran di web, pengingat belajar (bisa dimatikan), pengumuman penting (promosi wajib bisa berhenti langganan).
- Bisnis (`dukungan@`, `halo@`): bantuan pengguna (wajib dicantumkan di App Store, Play Store, Google OAuth, dan Privasi); akun layanan (Apple, Google Play, Cloudflare, Supabase, RevenueCat, payment gateway, media sosial); kerja sama (LPK, kursus, kampus, kreator, media); legal dan administrasi (PSE, merek, pajak); masukan pengguna dan laporan kesalahan konten.

**Media sosial**

- [ ] Amankan satu nama yang sama di Instagram, TikTok, YouTube, X atau Threads, dan halaman Facebook (perlu untuk iklan Meta), mis. `@atum.pet`, `@atumapp`, atau `@atum.nihongo`. Akun boleh kosong dulu.
- [ ] Daftar memakai `halo@atum.pet`, bukan email pribadi. 2FA menyala di semua akun.
- [ ] Profil seragam: logo paw di atas biru, bio singkat gaya atum, tautan ke atum.pet.

**Keamanan**

- [x] RLS per pengguna di `profiles`, `progress`, `srs`; tabel `admins` tanpa izin tulis; tidak ada kunci rahasia di repo (dicek 25 Oktober 2026).
- [ ] Aktifkan perlindungan kata sandi bocor (HaveIBeenPwned) di Supabase › Authentication, kalau tersedia di paketnya; kalau tidak, pastikan panjang minimal kata sandi wajar.
- [ ] Peringatan `delete_account` dari pemeriksa Supabase memang disengaja (hanya menghapus akun pemanggil).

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
- [ ] Status pembelian dicatat di server (mis. webhook RevenueCat ke tabel tanpa izin tulis untuk pengguna). Data di `progress` bisa diubah pemiliknya sendiri, jadi tidak boleh dipakai untuk hak beli atau papan peringkat.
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

**Akun konten otomatis** (setelah atum matang, sekitar rilis mobile):

- Format "1 menit bareng Atum": berita, sejarah, budaya, dan musim di Jepang, dengan 1–3 kata atau kalimat Jepang beserta suara dan furigana, ditutup kuis kecil dan ajakan ke atum.pet.
- Rubrik per kucing: Atum kata hari ini, Miko budaya santai, Ace berita dan fakta cepat, Mochi makanan dan musim.
- Produksi otomatis dengan alat video promo dan suara Kokoro; naskah disiapkan otomatis tapi **selalu ditinjau manusia** sebelum diunggah (akurasi, label konten AI, hak cipta).
- Unggah terjadwal lewat Instagram Graph API dan TikTok Content Posting API, atau manual dulu. Satu video sehari di awal.
- Sambil menunggu: kumpulkan ide topik di satu catatan.

**Pesan utama:** teman belajar yang mengikuti urutan buku di kelasmu, ditemani kucing yang tumbuh bersamamu.

## Biaya rutin

| Pos | Sekarang | Setelah rilis mobile |
| --- | --- | --- |
| Domain atum.pet (Cloudflare) | US$20,20 per tahun | sama |
| Cloudflare Pages, R2, Web Analytics, Email Routing | gratis (R2 gratis sampai 10 GB) | sama |
| Supabase | gratis | gratis; Pro sekitar US$25 per bulan kalau butuh backup otomatis atau sudah ramai |
| SMTP (Resend atau Brevo) | gratis dalam kuota bulanan | sama |
| Apple Developer | – | US$99 per tahun |
| Google Play | – | US$25 sekali |

## Usulan minggu depan

1. Putuskan keputusan terbuka nomor 1 dan 3.
2. Fase 0: beli atum.pet, Cloudflare Pages, login Google atas nama atum, email, amankan nama media sosial.
3. Fase 1: K1 sampai K5.
4. Mulai Fase 2 dan dokumen pemetaan Kota 2.
