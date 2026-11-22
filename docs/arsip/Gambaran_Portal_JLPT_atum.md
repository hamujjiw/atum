# Gambaran Portal JLPT

Gambaran penuh untuk pemilik proyek (14 November 2026). Dasarnya `docs/arsip/PRD_Portal_JLPT_atum.md`; dokumen ini menjelaskan apa yang akan terasa di tangan pengguna, bagaimana dibangun, kapan, dan keputusan apa yang masih perlu kamu ambil. Maket layar: https://claude.ai/artifact/WauRrxKuSqonSWmDHG36Z3 (sumber `docs/arsip/maket/portal-jlpt.html`). Roadmap cetak: `docs/arsip/Roadmap_Portal_JLPT_atum.pdf`.

Minggu ini hanya perencanaan. Belum ada kode aplikasi, konten, database, atau pembayaran yang diubah.

## 1. Singkatnya

Portal JLPT adalah **jalur belajar kedua di dalam atum**, khusus persiapan ujian JLPT N5, N4, dan N3. Kota tetap jadi jalan utama dan tetap gratis. Portal dibuka dari menu **Lainnya**; begitu masuk, bar tab dan isinya berganti ke versi portal, tapi akun, kucing, koban, streak, dan hafalan tetap satu.

Yang membuatnya masuk akal untuk atum:

- **Mesinnya sudah ada.** Pemutar soal, suara Azure, kartu kanji dan goresan, SRS, generator konten, akun Supabase. Portal menambah mode ujian, daftar per level, dan pembayaran.
- **Hafalannya nyambung.** Setelah Kobe, jalur kota sudah mengajarkan sekitar 837 kosakata dan 253 kanji (hitungan `audit.py`: Fukuoka 130 kata, Hiroshima 331 kata dan 103 kanji, Okayama 122 dan 36, Kobe 254 dan 114). Sebagian besar isi N5 sudah dikenal pengguna kota, jadi portal tidak mengajar ulang, cukup menandai dan menguji dengan gaya ujian.
- **Sumber pemasukan yang adil.** Belajar di kota gratis; yang dibayar adalah latihan bergaya ujian, simulasi, dan jalur per level.

**Untuk siapa**

| Orang | Datang dari | Butuhnya |
| --- | --- | --- |
| Pengguna kota yang mulai serius | Fukuoka sampai Kobe | Tahu sejauh apa dari N5 atau N4, latihan bentuk soal ujian, simulasi berwaktu |
| Pejuang ujian | Langsung cari "persiapan JLPT" | Jalur per level, kosakata dan kanji per level, rapor per bagian |
| Calon pekerja atau pemagang ke Jepang | Butuh sertifikat N4 atau N3 | Jalur yang jelas sampai N3, latihan dengar dan baca |

Portal **tidak** mengaku resmi, tidak memakai logo, dan tidak menjanjikan lulus. Bahasanya "persiapan JLPT", "latihan bergaya ujian", "skor perkiraan".

## 2. Perjalanan pengguna

```
Kota (gratis) ──► Lainnya ──► kartu Portal JLPT
                                 │
             Fase 1 (uji minat)  ├─► "Segera hadir": kenal ujian N5, mini tes N5 gratis, daftar tunggu
                                 │
             Fase 3 dan seterusnya
                                 ▼
                    Beranda portal (pilih N5, N4, N3)
                      │        │          │
                      │        │          └─► Ujian: kenal ujian, mini tes (gratis) ─► rapor
                      │        └─► Belajar: unit pertama gratis
                      ▼
                  Kunci di unit 2 / latihan per bagian / simulasi
                      ▼
                  Halaman paket ─► masuk akun (kalau tamu) ─► bayar di gateway ─► kembali, semua terbuka
                      ▼
          Belajar, Ulangan harian, Kata, Huruf, latihan per bagian ─► simulasi ─► rapor dan kesiapan
                      ▼
                  "Kembali ke kota" kapan saja; hafalan dari portal ikut muncul di ulangan kota
```

Langkah yang terasa oleh pengguna kota:

1. **Bar bawah berubah sekali** (J1): Belajar, Latihan (Ulangan dan Kata digabung dengan segmen), Huruf, Profil, Lainnya. Lainnya membuka lembar bawah: kartu Portal JLPT yang menonjol, Toko, Lemari, Pengaturan.
2. **Kartu portal tahu keadaanmu.** Sebelum dibuka: "Segera hadir · Daftar tunggu". Sesudah: level aktif dan cincin kesiapan ("N5 · siap 64%").
3. **Masuk portal pertama kali**: satu layar sambutan singkat, pilih level. Level disarankan dari kota terakhir (Fukuoka dan Hiroshima ke N5, Okayama dan Kobe ke N4), dengan pilihan "Cek dulu dengan mini tes".
4. **Butir yang sudah dikuasai di kota ditandai**, tidak diajarkan ulang. Unit yang semuanya sudah dikuasai bisa dilewati lewat tes singkat.
5. **Pembeli**: semua level yang ada terbuka. Tamu yang mau membeli diminta masuk akun dulu supaya hak aksesnya tidak hilang.
6. **Keluar**: tombol "Kembali ke kota" selalu terlihat di header portal; tombol kembali sistem dari beranda portal juga kembali ke kota.

## 3. Peta layar

Semua layar ikut aturan atum: lebar mulai 360 px, layar satu langkah muat tanpa gulir di 375 x 660, desktop mulai 1024 px dengan menu kiri, terang dan gelap. Warna aksen portal memakai token baru `--portal-*` (usulan: biru nila tenang yang diturunkan dari `--ai-800` dan `--ai-900`, dengan aksen emas `--yama` untuk kesiapan), jadi portal terasa sedikit lebih serius tanpa keluar dari keluarga warna atum.

Tanda di kolom terakhir: **G** gratis, **B** berbayar, **L** bisa dilihat tapi dikunci.

| No | Layar dan rute | Tujuan | Isi | Tombol utama | Keadaan kosong | G/B |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | Lembar Lainnya (lembar bawah dari bar tab) | Pintu masuk | Kartu Portal JLPT (level aktif, cincin kesiapan atau "Segera hadir"), Toko, Lemari, Pengaturan | Ketuk kartu portal | Sebelum dibuka: "Segera hadir" dan tombol "Gabung daftar tunggu" | G |
| P2 | Segera hadir `/jlpt` (Fase 1) | Uji minat | Apa portal itu, tiga manfaat, kenal ujian N5, mini tes N5, harga daftar tunggu | "Gabung daftar tunggu" | Sudah terdaftar: centang dan "Kami kabari kamu" | G |
| P3 | Sambutan portal `/jlpt/mulai` | Pilih level | Tiga kartu N5, N4, N3 dengan cakupan singkat, saran level dari kota | "Mulai N5" | Pengguna baru tanpa kota: saran "Cek dulu dengan mini tes" | G |
| P4 | Beranda portal `/jlpt/:level` (tab Belajar) | Tahu harus apa hari ini | Header "Portal JLPT · N5" dengan pemilih level, kartu kesiapan (cincin dan empat bilah bagian), kartu "Lanjutkan" ke unit berikut, peta unit topik | "Lanjutkan" | Belum mulai: kartu "Unit 1 · Angka dan waktu" dan "Sudah belajar di kota? 74% kata N5 sudah kamu kenal" | G unit 1, L sisanya |
| P5 | Unit topik `/jlpt/:level/unit/:id` | Belajar satu topik | Daftar kata, kanji, pola unit dengan tanda dikuasai, 4 sesi (kenal, latih, gaya ujian, baca atau dengar), tombol lewati unit | "Mulai sesi" | Semua sudah dikuasai: "Semua sudah kamu kuasai di kota" dan "Tes lewati" | G unit 1, B lainnya |
| P6 | Sesi soal (pemutar, mode `drill`) | Latihan bergaya ujian dengan umpan balik | Nomor soal, kalimat dengan bagian bergaris bawah, empat pilihan bernomor 1 sampai 4, lembar umpan balik dengan pembahasan | "Periksa", lalu "Lanjut" | Tidak ada | Sesuai unit |
| P7 | Ulangan portal `/jlpt/:level/ulangan` | Hafalan harian | Kartu jatuh tempo (batas harian 30, terlemah dulu), tata bahasa harian kalimat rumpang, kata berbintang | "Mulai ulangan" | Tidak ada yang jatuh tempo: "Ulangan hari ini beres" dan tombol tata bahasa harian | B (ulangan kota tetap gratis di jalur kota) |
| P8 | Huruf portal `/jlpt/:level/huruf` | Kanji per level | Kisi kanji level dengan tanda dikuasai (paw, sama dengan tab Huruf), kartu kanji (arti, on, kun, kata dari daftar level, goresan) | "Latih kanji" | Semua dikuasai: lencana emas | L untuk gratis, B |
| P9 | Kata portal `/jlpt/:level/kata` | Kosakata per level | Segmen per topik, baris kata (kanji, kana, arti, suara, bintang), saringan "belum dikuasai" | "Latih 10 kata" | Saringan kosong: "Semua kata di topik ini sudah kamu kuasai" | L untuk gratis, B |
| P10 | Ujian `/jlpt/:level/ujian` | Pusat latihan ujian | Kenal ujian, mini tes, latihan per bagian (文字・語彙, 文法, 読解, 聴解), simulasi 1 sampai 3, riwayat rapor | "Mini tes" (gratis) atau "Simulasi" | Belum ada riwayat: "Mulai dari mini tes, 15 menit" | Kenal ujian dan mini tes G, sisanya B |
| P11 | Kenal ujian `/jlpt/:level/ujian/kenal` | Paham format | Bagian dan waktu, skor dan batas lulus per bagian, jadwal Juli dan Desember, strategi singkat | "Coba mini tes" | Tidak ada | G |
| P12 | Simulasi (pemutar mode `exam`) | Latihan seperti hari ujian | Timer per bagian, kisi nomor soal (terjawab, ditandai, kosong), lompat dan tandai, tanpa umpan balik, tanpa kucing dan tanpa bunyi | "Selesai bagian ini" (dengan konfirmasi) | Waktu habis: bagian ditutup otomatis | B |
| P13 | Rapor `/jlpt/:level/ujian/rapor/:id` | Tahu posisi | Skor perkiraan per bagian dan total dengan garis batas lulus, tanda lulus atau belum per bagian, soal salah dengan pembahasan, butir yang masuk Ulangan | "Ulangi soal yang salah" | Mini tes: rapor ringkas tanpa skala penuh | G untuk mini tes, B |
| P14 | Paket `/jlpt/paket` | Membeli | Tiga paket, apa yang terbuka, cara bayar (QRIS, e-wallet, virtual account), catatan pengembalian dana dan tautan Syarat | "Pilih Tahunan" | Sudah membeli: "Akses aktif sampai 14 Nov 2027" | G (halamannya) |
| P15 | Lembar kunci (lembar bawah saat ketuk isi B) | Menjelaskan kunci tanpa memaksa | Apa yang terbuka, harga mulai Rp12.400 per bulan, tombol lihat paket, "Nanti saja" | "Lihat paket" | Tamu: tombol berubah "Masuk dulu untuk membeli" | G |
| P16 | Selesai bayar `/jlpt/paket/selesai` | Konfirmasi | Kucing bersorak, "Portal terbuka", masa aktif, tombol ke beranda portal | "Mulai belajar" | Pembayaran tertunda (VA belum dibayar): "Menunggu pembayaran" dengan tombol cek ulang | G |

**Desktop**: menu kiri berganti ke item portal (Belajar, Ulangan, Huruf, Kata, Ujian) di bawah header "Portal JLPT · N5" dan tombol "Kembali ke kota"; kolom tengah 560 px; panel kanan menampilkan kartu kesiapan, ulangan hari ini, dan simulasi berikutnya. Simulasi di desktop memakai kolom 680 px dengan kisi nomor soal di panel kanan.

## 4. Isi per level

Angka kata, kanji, dan pola adalah perkiraan umum yang tidak resmi (JLPT tidak menerbitkan daftar sejak 2010). Daftar final disusun di J9, J15, dan J19 dari sumber terbuka yang lisensinya jelas. Kolom "sudah dari kota" adalah perkiraan kasar sebelum dipetakan; angka pastinya dihitung `audit.py` versi portal di J9.

| | N5 | N4 | N3 |
| --- | --- | --- | --- |
| Kata kumulatif | sekitar 800 | sekitar 1.500 | sekitar 3.700 |
| Kanji kumulatif | sekitar 100 | sekitar 300 | sekitar 650 |
| Pola tata bahasa | sekitar 80 | sekitar 130 (kumulatif) | sekitar 180 (kumulatif) |
| Sudah dari kota (perkiraan) | 70 sampai 85% kata, hampir semua kanji dan pola | 40 sampai 55% | 15 sampai 25% |
| Unit topik (usulan) | 12 | 14 | 20 |
| Soal latihan | sekitar 600 | sekitar 800 | sekitar 1.200 |
| Simulasi penuh | 3 | 3 | 3 |
| Mini tes gratis | 1 (20 soal) | 1 (20 soal) | 1 (24 soal) |
| Waktu ujian (dicek ulang di J2) | 20 + 40 + 30 menit | 25 + 55 + 35 menit | 30 + 70 + 40 menit |
| Skala skor | 0 sampai 120 dan 0 sampai 60, total 180 | sama | 0 sampai 60 per bagian (tiga), total 180 |
| Batas lulus (dicek ulang) | total 80, tiap bagian 38 dan 19 | total 90, tiap bagian 38 dan 19 | total 95, tiap bagian 19 |

**Unit topik N5 (usulan, disusun ulang di J9):** angka dan waktu; keluarga dan orang; makan dan belanja; rumah dan benda; kota dan arah; kegiatan harian; cuaca dan musim; sekolah dan kerja; hobi dan suka; badan dan kesehatan; transportasi dan jalan-jalan; ulasan N5.

**Isi satu unit:** 4 sesi. Sesi 1 kenal (kata, kanji, pola baru yang belum dikenal dari kota, memakai bentuk soal atum yang sudah ada); sesi 2 latih (campuran L01 sampai L09); sesi 3 gaya ujian (bentuk soal ujian, empat pilihan bernomor, pembahasan); sesi 4 bacaan pendek atau dialog dengar. Aturan Landasan tetap berlaku: paling banyak 3 kata baru dan 1 pola baru per sesi, butir lama muncul lagi berjarak.

**Bentuk soal per bagian** (semua orisinal, pilihan 1 sampai 4):

| Bagian | N5 | N4 tambahan | N3 tambahan |
| --- | --- | --- | --- |
| 文字・語彙 | baca kanji, tulis kanji, isi konteks, padanan arti | pemakaian kata | sama dengan N4, kosakata lebih abstrak |
| 文法 | pilih bentuk, susun kalimat (bintang di posisi ★), tata bahasa dalam teks | sama | sama, pola lebih panjang |
| 読解 | teks pendek, teks sedang, cari informasi (jadwal, poster) | sama, teks lebih panjang | teks panjang |
| 聴解 | memahami tugas, memahami poin, ungkapan yang tepat, tanggapan cepat | sama | memahami garis besar |

Bentuk "susun kalimat ★" dan "cari informasi" belum ada di atum; keduanya dibuat sebagai jenis soal baru di pemutar (J8a), selebihnya memakai pilihan ganda yang sudah ada dengan tata letak bernomor.

## 5. Gratis dan berbayar

Mengikuti PRD bagian 6.

| Bagian | Gratis | Berbayar |
| --- | --- | --- |
| Kenal ujian dan peta cakupan per level | Ya | Ya |
| Mini tes per level dan rapornya | Ya | Ya |
| Unit pertama jalur Belajar tiap level | Ya | Ya |
| Jalur Belajar penuh, Huruf, dan Kata per level | Lihat saja | Ya |
| Ulangan portal dan tata bahasa harian | Tidak | Ya |
| Latihan per bagian, simulasi, rapor penuh, kesiapan | Tidak | Ya |

Yang tidak pernah dikunci: semua kota, Ulangan kota, tab Huruf dan Kata kota, surat, cerita, kucing, dan Toko koban. Koban tidak bisa dipakai membeli portal, dan portal tidak menjual koban (supaya tidak terasa seperti permainan berbayar).

## 6. Harga dan cara bayar

**Harga (PRD bagian 7):** Bulanan Rp29.000, Tahunan Rp149.000 (sekitar Rp12.400 per bulan), Seumur hidup Rp299.000 (Rp199.000 untuk daftar tunggu). Satu paket membuka semua level yang ada dan yang menyusul.

**Usulan bentuk: semua paket sekali bayar, tanpa perpanjangan otomatis.** "Bulanan" jadi "Akses 30 hari". Alasannya: QRIS, virtual account, dan sebagian e-wallet memang tidak bisa ditarik otomatis; tidak perlu menangani pembatalan, gagal tarik, dan email tagihan; dan atum tetap jujur saat bilang tidak ada langganan. Sebelum masa aktif habis, kartu portal memberi pengingat 7 hari dan 1 hari. Ini butuh keputusan pemilik (D6).

**Cara bayar web:** satu payment gateway lokal (Midtrans atau Xendit, belum diputuskan; D5), sesuai keputusan pemilik no. 4 di PRD. Tidak ada layanan lain.

1. Halaman paket (P14) membuat pesanan lewat Supabase Edge Function `create-checkout` (sisi server, kunci gateway tidak pernah di klien).
2. Pengguna dialihkan ke halaman bayar gateway (QRIS, e-wallet, virtual account).
3. Gateway memanggil Edge Function `payment-webhook`, yang memeriksa tanda tangan, lalu menulis tabel `entitlements` (user_id, produk, berlaku_sampai, sumber, id transaksi). RLS: pengguna hanya bisa membaca miliknya; hanya fungsi server yang bisa menulis.
4. Klien membaca hak akses lewat layanan baru `entitlementService` dan hook `useEntitlement`. Di `npm run dev`, mode demo, dan artifact memakai hak akses simulasi (tombol di halaman pengembangan), tanpa server.
5. Data kartu dan dompet tidak pernah menyentuh atum. Halaman Privasi dan Syarat diperbarui; pengembalian dana mengikuti kebijakan gateway dan ditulis di Syarat.

**Toko aplikasi** (Fase 6): pembelian di dalam aplikasi lewat App Store dan Play Store saat aplikasi seluler ada; hak akses dari web tetap berlaku setelah masuk akun.

## 7. Data dan arsitektur

Prinsipnya **satu mesin, satu hafalan**; portal menambah cara mengelompokkan, bukan salinan.

| Lapisan | Yang dipakai ulang | Yang baru |
| --- | --- | --- |
| Konten | `items.json` (kosakata, pola, kanji), `strokes.json`, generator `core.py`, `check:content` | `tools/content-generator/jlpt/` (daftar level, unit topik, bank soal, naskah baca dan dengar) menulis `content/jlpt/n5.json` dan seterusnya. Butir baru masuk `items.json` dengan id biasa (`vocab:...`, `kanji:X`), jadi kota berikutnya bisa memakainya. Peta level `content/jlpt/levels.json`: id butir ke level |
| Hafalan | `srs.items`, `srs.words`, `kanji`; rumus SRS di `src/domain/srs.ts` | `jlpt.grammar` (SRS kalimat rumpang), `jlpt.starred`; saringan level di antrean |
| Progres | Dokumen progres, `progressService`, sinkron Supabase di belakang | `jlpt.level`, `jlpt.units`, `jlpt.attempts` (paling banyak 50 terakhir: skor per bagian, waktu, id butir salah). Kolom `jlpt jsonb` di `profiles`, migrasi lokal di `store.ts`, `CURRICULUM_VERSION` tidak perlu naik karena hanya menambah bagian |
| Pemutar | Pemutar pelajaran, L01 sampai L09, lembar umpan balik, suara | Mode `drill` (pembahasan setelah jawab) dan `exam` (timer, kisi nomor, tanda, tanpa umpan balik); dua jenis soal baru (susun ★, cari informasi) |
| Suara | `npm run voice`, Azure, cache paket (V0) | Dialog dengar beberapa pembicara dengan jeda gaya ujian; perkiraan 1.500 klip untuk N5 |
| Akun | `authService`, Supabase | `entitlementService`, tabel `entitlements`, dua Edge Function, tabel `waitlist` (Fase 1) |
| Rute | React Router | `/jlpt`, `/jlpt/mulai`, `/jlpt/:level/...`, `/jlpt/paket`; penjaga rute untuk isi berbayar |

**Kesiapan** dihitung di `src/domain/jlptReadiness.ts` (logika murni): bagian 文字・語彙 dari porsi kata dan kanji level yang sudah di level SRS dikuasai; 文法 dari pola dan `jlpt.grammar`; 読解 dan 聴解 dari rata-rata latihan dan simulasi terakhir. Ditampilkan sebagai "siap 64%", bukan peluang lulus.

**Skor rapor** memakai skala ujian (0 sampai 60 atau 120) dari persen benar per bagian. Skor JLPT asli memakai penyetaraan statistik, jadi rapor atum selalu berlabel "skor perkiraan".

## 8. Fase dan ukuran

Ukuran: **S** satu sesi pendek, **M** satu sesi penuh, **L** satu sesi penuh dan mungkin dua. Minggu dihitung sejak Kobe selesai (B16), dengan asumsi satu jalur kode dan satu jalur konten berjalan bersamaan seperti sekarang.

| Fase | Langkah | Model | Ukuran | Minggu | Tonggak |
| --- | --- | --- | --- | --- | --- |
| 0 Persiapan | J0 gambaran, maket, roadmap (dokumen ini) | Opus | M | 0 | Pemilik menyetujui maket dan keputusan D1 sampai D4 |
| | J1 bar bawah baru dan lembar Lainnya | Sonnet | M | 1 | Bar lima tempat jalan, e2e lulus |
| 1 Uji minat | J2 halaman segera hadir, kenal ujian N5, daftar tunggu | Sonnet | M | 2 | Deploy dengan izin pemilik |
| | J3 mini tes N5 dan mode `drill` sederhana | Opus | M | 2 sampai 3 | Mini tes bisa diselesaikan |
| | Gerbang: kumpulkan pendaftar | Pemilik | | 3 sampai 6 | Target D2 tercapai |
| 2 Mesin | J4 cangkang portal | Sonnet | M | 7 | Rute, header level, bar portal, desktop |
| | J5 data portal dan migrasi | Sonnet | M | 7 | Migrasi diterapkan dengan izin pemilik |
| | J6 Huruf dan Kata portal | Sonnet | M | 8 | |
| | J7 Ulangan portal dan tata bahasa harian | Sonnet | M | 8 | |
| | J8a pemutar `exam` dan dua jenis soal baru | Sonnet | L | 9 | Simulasi contoh bisa diselesaikan |
| | J8b rapor dan kesiapan | Sonnet | M | 10 | |
| 3 N5 dan rilis berbayar | J9 daftar N5 dan unit topik | Opus | L | 8 sampai 9 (boleh lebih awal) | Daftar dan pemetaan disetujui |
| | J10 bank soal 文字・語彙 dan 文法 N5 | Opus | L | 10 sampai 11 | `check:content` lulus, tinjauan acak |
| | J11 bacaan dan dengar N5, suara | Opus | L | 11 sampai 12 | |
| | J12 simulasi N5, jalur Belajar N5, mini tes final | Sonnet | M | 12 | |
| | J13a pembayaran sisi server (sandbox) | Sonnet | M | 12 | Webhook sandbox menulis `entitlements` |
| | J13b halaman paket, gerbang, Privasi dan Syarat, teks "gratis" | Sonnet | M | 13 | |
| | J14 uji akhir dan rilis N5 | Sonnet | M | 14 | **Rilis N5 berbayar**, deploy dengan izin pemilik |
| 4 N4 | J15 sampai J18 | Opus, Sonnet | 2L + 2M | 15 sampai 20 | Rilis N4 |
| 5 N3 | J19 sampai J25 | Opus, Sonnet | 5L + 2M | 21 sampai 30 | Rilis N3 |
| 6 Seluler | pembelian toko aplikasi | Sonnet | M sampai L | ikut rencana aplikasi seluler | |

Perubahan dari PRD: J8 dan J13 dipecah dua (keduanya terlalu besar untuk satu sesi), dan J9 boleh dimulai selama gerbang Fase 1 karena daftar N5 berguna juga untuk kota (pemetaan butir kota ke level). PRD sudah diperbarui.

**Jalur bersamaan:** jalur konten (Opus: J9, J10, J11) dan jalur mesin (Sonnet: J4 sampai J8b) tidak saling bergantung sampai J12. Pembayaran (J13a) hanya bergantung pada J5.

## 9. Risiko

| Risiko | Akibat | Penanganan |
| --- | --- | --- |
| Bank soal mahal dan lama | Rilis mundur | Rilis per level; generator dan pemeriksa otomatis; Opus menulis, Sonnet merakit; N5 dulu |
| Soal bermakna ganda atau lebih dari satu jawaban benar | Kepercayaan turun, permintaan pengembalian dana | `check:content` (empat pilihan unik, satu kunci, cakupan daftar), tinjauan acak 10% per batch oleh peninjau, tombol lapor soal yang sudah ada |
| Klaim berlebihan | Masalah merek dan kepercayaan | "Persiapan JLPT", "skor perkiraan", tanpa logo dan tanpa janji lulus; satu kalimat penafian di Kenal ujian dan Paket |
| Pengguna kota merasa dipaksa membayar | Ulasan buruk | Kota tetap gratis penuh; lembar kunci punya "Nanti saja"; tidak ada iklan atau penghitung mundur |
| Teks "Gratis sepenuhnya, tanpa langganan" di Sambutan dan Tentang jadi tidak benar | Menyesatkan | Diganti di J13b sebelum rilis berbayar (D3) |
| Webhook gagal atau terlambat | Pembeli tidak terbuka aksesnya | Halaman "Menunggu pembayaran" dengan cek ulang ke Edge Function; idempoten per id transaksi; uji sandbox di J14 |
| Format ujian berubah | Bentuk soal usang | Waktu dan batas lulus dicek ulang dari situs resmi tiap rilis level dan disimpan di satu berkas konten |
| Bagian 聴解 terdengar kaku | Latihan dengar kurang meyakinkan | Beberapa suara Azure, jeda gaya ujian, naskah diperiksa pemilik di J11 |
| Minat ternyata kecil | Kerja Fase 2 dan 3 sia-sia | Gerbang daftar tunggu di Fase 1 sebelum mesin dibangun |
| Lisensi daftar level | Harus dicabut | Hanya sumber berlisensi terbuka, dicatat di `/tentang/sumber`; arti Indonesia ditulis sendiri |
| Aturan toko aplikasi | Harga atau tautan web ditolak | Dicek saat Fase 6; hak akses web tetap dihormati |

## 10. Keputusan untuk pemilik

Yang perlu diputuskan sebelum fase berikutnya, dengan rekomendasiku.

| No | Keputusan | Sebelum | Rekomendasi |
| --- | --- | --- | --- |
| D1 | **Aturan 3 CLAUDE.md** melarang menyebut N5, JLPT, dan JFT di teks antarmuka. Portal butuh pengecualian. | J1 | Pengecualian terbatas: "JLPT" dan "N5/N4/N3" boleh di rute `/jlpt`, kartu portal di Lainnya, halaman paket, Privasi dan Syarat. Jalur kota tetap tanpa sebutan itu. Larangan janji lulus tetap. Aturan 3 ditulis ulang di J1. |
| D2 | Target pendaftar daftar tunggu untuk lanjut ke Fase 2 | J2 | 300 pendaftar dalam 4 minggu, atau 5% pengguna aktif mingguan, mana yang lebih dulu |
| D3 | Teks "Gratis sepenuhnya, tanpa langganan" (Sambutan) dan "Semua materi gratis" (Tentang) | J13b | Ganti jadi "Belajar di kota gratis selamanya" dan jelaskan portal sebagai tambahan berbayar di Tentang |
| D4 | Persetujuan maket (P1 sampai P16, terang dan gelap, desktop) dan warna aksen portal | J1 dan J4 | Setujui arah maket; warna aksen nila tenang dengan emas untuk kesiapan |
| D5 | Payment gateway: Midtrans atau Xendit | J13a | Xendit: API tagihan sederhana, QRIS dan e-wallet dan VA dalam satu halaman, sandbox mudah. Midtrans juga baik kalau sudah punya akun |
| D6 | Paket sekali bayar tanpa perpanjangan otomatis ("Akses 30 hari" menggantikan "Bulanan") | J13a | Ya, sekali bayar semua |
| D7 | Harga final dan promo | J13b | Pertahankan harga PRD; daftar tunggu Rp199.000 seumur hidup selama 30 hari pertama |
| D8 | Sumber daftar level (lisensi) | J9 | Daftar JLPT Jonathan Waller (CC BY, dicek ulang di J9) sebagai dasar, JMdict dan KANJIDIC (EDRDG, CC BY-SA) untuk bacaan; arti Indonesia ditulis sendiri |
| D9 | Peninjau bahasa untuk bank soal | J10 | Satu peninjau penutur Jepang atau pengajar berpengalaman, tinjauan acak 10% per batch dan semua naskah dengar |
| D10 | Tamu boleh mengerjakan mini tes tanpa akun? | J3 | Ya, hasil disimpan lokal; akun hanya diminta saat membeli |
| D11 | J9 boleh dimulai selama gerbang Fase 1? | Gerbang | Ya, karena pemetaan level juga berguna untuk kota |
| D12 | Bar bawah baru (Latihan menggabungkan Ulangan dan Kata) dikerjakan walau portal belum lolos gerbang? | J1 | Ya, karena Lainnya dibutuhkan untuk Toko, Lemari, dan uji minat portal |
