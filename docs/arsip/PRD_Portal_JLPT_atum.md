# PRD Portal JLPT

Status: **disetujui sebagai arah, dikerjakan setelah Kobe selesai** (14 November 2026). Menggantikan `docs/arsip/Rencana_JLPT_atum.md` sebagai acuan utama; dokumen itu tetap jadi catatan diskusi.

## 1. Ringkasan

Portal JLPT adalah jalur belajar kedua di dalam aplikasi atum, khusus persiapan ujian JLPT level N5, N4, dan N3. Pengguna masuk lewat menu **Lainnya** di bar bawah, lalu seluruh cangkang aplikasi berganti: bar tab, jalur belajar, daftar huruf dan kata, serta tab Ujian. Akun, kucing, koban, streak, dan Profil tetap sama. Portal berbayar dengan bagian gratis yang cukup untuk mencoba. Inti belajar di kota tetap gratis.

## 2. Tujuan dan bukan tujuan

**Tujuan**

1. Memberi jalur yang jelas untuk orang yang belajar demi JLPT, tujuan paling umum calon pengguna.
2. Menutup celah kosakata dan kanji: kota fokus pada tata bahasa dan situasi hidup, sedangkan setelah Kobe kosakata baru setara N5 sampai awal N4 (sekitar 820 kata dan 250 kanji).
3. Sumber pemasukan pertama yang adil: nilai jelas, harga murah, kota tetap gratis.
4. Membangun di atas mesin yang sudah ada (pemutar soal, suara, kanji, SRS, generator konten), bukan aplikasi kedua.

**Bukan tujuan**

- Tidak mengaku resmi dan tidak menjanjikan lulus. Nama "JLPT" dipakai deskriptif ("persiapan JLPT").
- Tidak menyalin soal ujian resmi. Semua soal orisinal.
- Tidak membangun kamus lengkap. Level N2 dan N1 di luar cakupan PRD ini.

## 3. Keputusan pemilik proyek

| No | Keputusan |
| --- | --- |
| 1 | Portal di aplikasi yang sama; pintu masuk di menu **Lainnya** (pola mirip aplikasi belajar populer, tanpa meniru bentuknya). |
| 2 | Cakupan N5, N4, N3; dirilis bertahap (mesin dan N5 dulu). |
| 3 | Berbayar, harga murah; pembayaran lewat web dulu, toko aplikasi menyusul. |
| 4 | Boleh menambah satu layanan pembayaran selain Supabase (aturan wajib 1 CLAUDE.md diubah di langkah pembayaran). |
| 5 | Satu mesin dan satu memori hafalan dengan jalur kota. |

## 4. Navigasi

### Bar bawah jalur kota (berubah)

Lima tempat: **Belajar**, **Latihan** (Ulangan dan Kata digabung dengan segmen di atas), **Huruf**, **Profil**, **Lainnya**. Lainnya membuka lembar bawah berisi: Portal JLPT (kartu menonjol dengan level dan status), Toko, Lemari, Pengaturan. Ikon toko di bar statistik tetap ada.

### Di dalam portal

- Header tetap: **"Portal JLPT · N5"** dengan pemilih level (N5, N4, N3), warna aksen portal (token baru `--portal-*`, nada lebih tenang dari jalur kota), dan tombol **"Kembali ke kota"** yang selalu terlihat.
- Bar bawah portal: **Belajar**, **Ulangan**, **Huruf**, **Kata**, **Ujian**.
- Rute di bawah `/jlpt/:level/...`. Tombol kembali sistem keluar ke jalur kota dari halaman akar portal.
- Desktop: menu samping berganti ke item portal dengan header level yang sama.

## 5. Isi portal per tab

### 5.1 Belajar (jalur level)

- Jalur unit per level, disusun per **topik ujian** (misalnya N5: angka dan waktu, keluarga, belanja, arah, kegiatan harian), bukan per kota. Tampilan peta memakai komponen peta yang sama dengan gaya portal.
- Tiap unit: kosakata dan kanji level itu, pola tata bahasa level itu, latihan bergaya ujian, dan satu bacaan pendek atau dialog dengar.
- Butir yang sudah dikuasai di jalur kota ditandai dan tidak diajarkan ulang; unit yang seluruh isinya sudah dikuasai bisa dilewati dengan tes singkat.

### 5.2 Ulangan

- Antrean SRS yang sama dengan jalur kota, disaring ke butir level aktif plus semua butir di bawahnya.
- **Batas harian** (bawaan 30 kartu, bisa diatur) dengan butir terlemah dulu, supaya antrean tidak menumpuk.
- **Tata bahasa harian** gaya kalimat rumpang (acuan gaya: Bunpro): satu kalimat per kartu, jawaban diketik, bentuk lain yang benar diterima.

### 5.3 Huruf

- Kanji per level dengan tanda sudah dikuasai, kartu kanji (arti, on dan kun, contoh kata dari daftar level), goresan KanjiVG, latihan menulis yang sudah ada.

### 5.4 Kata

- Kosakata per level dan per topik, dengan tanda sudah dikuasai, tombol suara, dan **bintang** untuk memasukkan kata ke Ulangan lebih sering.

### 5.5 Ujian

- **Kenal ujian** (gratis): bagian, waktu, skor, batas lulus per bagian dan total, jadwal Juli dan Desember, strategi.
- **Latihan per bagian:** 文字・語彙, 文法, 読解, 聴解 dengan bentuk soal persis ujian (pilihan nomor 1 sampai 4), pembahasan setelah menjawab.
- **Mini tes** (gratis, satu per level, sekitar 20 soal).
- **Simulasi penuh:** timer per bagian sesuai ujian, nomor soal bisa dilompati dan ditandai, tanpa umpan balik sampai selesai, tanpa reaksi kucing dan tanpa bunyi benar atau salah.
- **Rapor:** skor per bagian dan total dalam skala ujian, tanda lulus atau belum terhadap batas tiap bagian, daftar soal salah dengan pembahasan, dan butir yang masuk Ulangan otomatis.
- **Kesiapan:** cincin per level dan bilah per bagian ("kosakata siap 82%, membaca 60%"), dihitung dari SRS dan riwayat latihan.

## 6. Gratis dan berbayar

| Bagian | Gratis | Berbayar |
| --- | --- | --- |
| Kenal ujian, peta cakupan per level | Ya | Ya |
| Mini tes per level | Ya | Ya |
| Unit pertama jalur Belajar tiap level | Ya | Ya |
| Jalur Belajar penuh, Huruf dan Kata per level | Lihat saja | Ya |
| Ulangan dan tata bahasa harian portal | Tidak | Ya |
| Latihan per bagian, simulasi, rapor, kesiapan | Tidak | Ya |

Butir dari jalur kota tetap bisa diulang gratis di Ulangan jalur kota.

## 7. Harga dan pembayaran

| Paket | Harga | Catatan |
| --- | --- | --- |
| Bulanan | Rp29.000 | Coba dulu |
| Tahunan | Rp149.000 | Sekitar Rp12.400 per bulan |
| Seumur hidup | Rp299.000 | Rp199.000 untuk yang ikut daftar tunggu |

Satu paket membuka semua level yang tersedia, termasuk yang ditambah kemudian. Acuan: Bunpro US$5 per bulan atau US$150 seumur hidup; Migii Rp189.050 per 3 bulan, Rp293.550 per tahun, Rp882.550 seumur hidup; Volingo Rp199.000 seumur hidup.

**Web:** payment gateway lokal (Midtrans atau Xendit; QRIS, e-wallet, virtual account). Alur: halaman paket di portal, checkout gateway, webhook diterima Supabase Edge Function yang memverifikasi tanda tangan, lalu menulis tabel `entitlements` (user_id, produk, berlaku_sampai, sumber, id transaksi) dengan RLS baca-sendiri. Klien membaca hak akses lewat `authService` atau layanan baru `entitlementService`. Tamu harus masuk akun dulu sebelum membeli. Halaman Privasi dan Syarat diperbarui. Pengembalian dana sesuai kebijakan gateway, ditulis di Syarat.

**Toko aplikasi (fase seluler):** pembelian di dalam aplikasi lewat sistem toko (biaya 15 sampai 30%, aturan per negara dicek saat rilis); hak akses dari web tetap berlaku setelah masuk akun. Harga toko boleh sedikit lebih tinggi.

## 8. Data dan arsitektur

- **Satu memori hafalan:** SRS butir (`srs.items`, `srs.words`, kanji) dipakai bersama; portal menambahkan penanda level per butir, bukan salinan butir.
- **Progres tidak terikat kota:** progres dan SRS ditandai per butir; kota dan level portal hanya cara mengelompokkan. Disiapkan sejak langkah Kobe B3.
- **Data portal baru** di dokumen progres: `jlpt.level` aktif, `jlpt.units` (tamat), `jlpt.attempts` (latihan, mini tes, simulasi: skor per bagian, waktu, butir salah), `jlpt.grammar` (SRS kalimat rumpang), `jlpt.starred`. Periksa `CURRICULUM_VERSION`, migrasi di `store.ts`, dan migrasi Supabase (kolom `jlpt jsonb` di `profiles`).
- **Konten** dibuat generator: `tools/content-generator/jlpt/` (daftar level, unit topik, bank soal per bagian, naskah bacaan dan dengar) menulis `content/jlpt/n5.json` dan seterusnya. `check:content` memeriksa skema soal ujian, empat pilihan unik, jawaban tunggal, dan cakupan daftar level.
- **Daftar level** (kata, kanji, pola) disusun dari sumber terbuka yang lisensinya jelas; sumber dan lisensi dicatat di dokumen dan halaman Sumber.
- **Suara:** dialog dengar direkam lewat `npm run voice` (beberapa pembicara), pembicara dan jeda sesuai gaya ujian.
- **Pemutar soal:** mode baru `exam` (timer, lompat soal, tanda, tanpa umpan balik, tanpa kucing) dan `drill` (umpan balik setelah jawab, pembahasan).

## 9. Ukuran isi (perkiraan, angka tidak resmi yang umum dipakai)

| Level | Kata kumulatif | Kanji kumulatif | Pola | Soal latihan | Simulasi |
| --- | --- | --- | --- | --- | --- |
| N5 | sekitar 800 | sekitar 100 | sekitar 80 | sekitar 600 | 3 |
| N4 | sekitar 1.500 | sekitar 300 | sekitar 130 | sekitar 800 | 3 |
| N3 | sekitar 3.700 | sekitar 650 | sekitar 180 | sekitar 1.200 | 3 |

## 10. Fase dan urutan

Setiap langkah satu sesi, sesuai cara kerja di `docs/arsip/Rencana_Eksekusi_atum.md` (mulai dari branch default, gabung kembali, satu sesi per langkah). Gambaran penuh, peta layar, ukuran, dan keputusan yang masih terbuka ada di `docs/arsip/Gambaran_Portal_JLPT_atum.md`; prompt siap tempel J1 sampai J14 ada di `docs/arsip/Rencana_Eksekusi_atum.md` bagian Portal JLPT.

### Fase 0: Persiapan (bisa disisipkan di akhir Kobe)

| Langkah | Model | Isi | Selesai kalau |
| --- | --- | --- | --- |
| J0 | Opus | Maket layar kunci di HP dan desktop, terang dan gelap, gambaran penuh, dan roadmap. **Selesai, menunggu persetujuan (14 November 2026):** `docs/arsip/Gambaran_Portal_JLPT_atum.md`, `docs/arsip/maket/portal-jlpt.html` (https://claude.ai/artifact/WauRrxKuSqonSWmDHG36Z3), `docs/arsip/Roadmap_Portal_JLPT_atum.pdf` | Pemilik menyetujui maket dan keputusan D1 sampai D4 di Gambaran bagian 10 |
| J1 | Sonnet | Bar bawah baru: Latihan (Ulangan dan Kata), Lainnya dengan lembar menu | e2e lulus, maket J0 diikuti |

### Fase 1: Uji minat (rilis kecil)

| Langkah | Model | Isi | Selesai kalau |
| --- | --- | --- | --- |
| J2 | Sonnet | Kartu Portal JLPT di Lainnya: halaman "segera hadir", kenal ujian N5, daftar tunggu (tabel Supabase `waitlist` dengan RLS), penghitung di admin | Deploy dengan izin pemilik; pendaftar bisa dihitung |
| J3 | Opus | Mini tes N5 gratis (sekitar 20 soal orisinal, tiga bagian, satu dialog dengar) dengan generator dan mode `drill` sederhana | `check:content` lulus; mini tes bisa diselesaikan |

Gerbang: lanjut ke Fase 2 kalau pendaftar daftar tunggu cukup (angka target ditetapkan pemilik).

### Fase 2: Mesin portal

| Langkah | Model | Isi |
| --- | --- | --- |
| J4 | Sonnet | Cangkang portal: rute `/jlpt/:level`, header level, bar bawah portal, tombol kembali, token warna, desktop |
| J5 | Sonnet | Data portal (`jlpt` di progres, migrasi lokal dan Supabase dengan izin pemilik), penanda level per butir, SRS bersama |
| J6 | Sonnet | Tab Huruf dan Kata portal (daftar per level, tanda dikuasai, bintang ke Ulangan) |
| J7 | Sonnet | Ulangan portal: saringan level, batas harian, tata bahasa harian kalimat rumpang |
| J8a | Sonnet | Pemutar mode `exam`: timer per bagian, kisi nomor, lompat dan tanda soal; jenis soal baru susun kalimat ★ dan cari informasi |
| J8b | Sonnet | Rapor (skor perkiraan per bagian) dan kesiapan |

### Fase 3: Konten N5 dan rilis berbayar

| Langkah | Model | Isi |
| --- | --- | --- |
| J9 | Opus | Daftar N5 (kata, kanji, pola) dari sumber terbuka, pemetaan ke butir kota, unit topik N5. Boleh dimulai selama gerbang Fase 1 (keputusan D11) |
| J10 | Opus | Bank soal N5 bagian 文字・語彙 dan 文法, dengan pembahasan |
| J11 | Opus | Bacaan dan naskah dengar N5, lalu suara |
| J12 | Sonnet | Tiga simulasi N5, jalur Belajar N5, mini tes final |
| J13a | Sonnet | Pembayaran sisi server di sandbox: tabel `entitlements`, Edge Function `create-checkout` dan `payment-webhook`, `entitlementService`, aturan wajib 1 CLAUDE.md diperbarui |
| J13b | Sonnet | Halaman paket, lembar kunci, gerbang gratis dan berbayar, Privasi dan Syarat, teks "gratis sepenuhnya" di Sambutan dan Tentang |
| J14 | Sonnet | Uji akhir (e2e penuh, uji pembayaran sandbox), catatan rilis, deploy dengan izin pemilik |

### Fase 4: N4

| Langkah | Model | Isi |
| --- | --- | --- |
| J15 | Opus | Daftar N4 dan unit topik |
| J16 | Opus | Bank soal N4 (dua sesi bila perlu) |
| J17 | Opus | Bacaan dan dengar N4, suara |
| J18 | Sonnet | Simulasi N4, jalur Belajar, rilis |

### Fase 5: N3

| Langkah | Model | Isi |
| --- | --- | --- |
| J19 | Opus | Daftar N3 dan unit topik |
| J20 sampai J22 | Opus | Bank soal N3 (tiga sesi) |
| J23 sampai J24 | Opus | Bacaan dan dengar N3 (bacaan lebih panjang), suara |
| J25 | Sonnet | Simulasi N3, jalur Belajar, rilis |

### Fase 6: Seluler

Pembelian di dalam aplikasi untuk App Store dan Play Store bersama rilis aplikasi seluler; sinkron hak akses lintas web dan toko.

## 11. Ukuran keberhasilan

- Pendaftar daftar tunggu (Fase 1) dan konversi daftar tunggu ke pembeli.
- Pengguna aktif mingguan portal, simulasi yang diselesaikan, kenaikan skor rata-rata antar simulasi.
- Retensi 30 hari pembeli, tingkat pengembalian dana.

## 12. Risiko

| Risiko | Penanganan |
| --- | --- |
| Bank soal mahal dan lama | Rilis bertahap per level; generator dan pemeriksa otomatis; Opus untuk naskah, Sonnet untuk perakitan |
| Kualitas soal (lebih dari satu jawaban benar) | `check:content` dan tinjauan acak per batch oleh pemilik atau peninjau |
| Klaim berlebihan | Teks "persiapan JLPT", tanpa janji lulus, tanpa logo resmi |
| Aturan toko aplikasi | Dicek saat Fase 6; hak akses web tetap dihormati |
| Data pembayaran | Data kartu tidak pernah menyentuh atum; hanya status hak akses yang disimpan |

## 13. Pertanyaan terbuka

1. Target pendaftar daftar tunggu untuk lanjut ke Fase 2.
2. Payment gateway: Midtrans atau Xendit.
3. Harga final dan masa promo.
4. Sumber daftar level (lisensi) dan peninjau bahasa untuk bank soal.
5. Pengecualian aturan 3 CLAUDE.md (tidak menyebut JLPT dan N5) untuk rute portal.
6. Teks "Gratis sepenuhnya, tanpa langganan" di Sambutan dan "Semua materi gratis" di Tentang sebelum rilis berbayar.
7. Paket sekali bayar tanpa perpanjangan otomatis ("Akses 30 hari" menggantikan Bulanan).

Rekomendasi untuk tiap pertanyaan ada di `docs/arsip/Gambaran_Portal_JLPT_atum.md` bagian 10 (D1 sampai D12).
