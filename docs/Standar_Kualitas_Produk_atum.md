# Standar Kualitas Produk atum

Dokumen ini adalah **acuan wajib satu pintu** yang melengkapi `docs/Pedoman_Kurikulum_atum.md` (isi kurikulum G1 sampai G47) dan `docs/Pedoman_Tata_Letak_Soal_atum.md` (tipografi soal). Setiap perubahan kode, tata letak, suara, dan layar di atum wajib mematuhi seluruh standar di bawah ini.

---

## 1. Filosofi Produk dan Hierarki Utama

1. **Tab Belajar adalah jantung aplikasi.** Semua fitur lain (Tab Huruf, Tab Kata, Tab Ulangan dan Ujian, Cerita, Obrolan, Surat, Buku Paw, Suara) menyambung dan mendukung progres jalur Paw, bukan berdiri sendiri dengan aturan berbeda.
2. **Jalur terpandu yang tenang, bukan dasbor penuh menu.** Setiap layar hanya punya satu fokus utama yang jelas. Tidak boleh ada elemen yang berdempet, kotak bertumpuk tanpa alasan, atau tombol sekunder yang menyaingi tombol utama.
3. **Konsisten lintas tema dan perangkat.** Semua layar wajib rapi di **mode terang dan gelap**, di **desktop 1280 × 800**, serta di **HP 375 × 660 dan 360 × 640** tanpa gulir horizontal (`scrollWidth <= innerWidth`) dan tanpa elemen terpotong.
4. **Dua bahasa utuh (EN dan ID).** Setiap teks antarmuka baru wajib diisi serentak di `src/strings/id.ts` dan `src/strings/en.ts`, dan semua arti materi wajib masuk `content/i18n/en.json` tanpa sisa bahasa Indonesia di mode Inggris.

---

## 2. Standar Layar Soal dan Latihan (Semua Mode)

Berlaku seragam untuk **Paw, Ulangan SRS, Latihan Huruf (Kana dan Kanji), Latihan Kata, Tantangan Kilat, Kilat Huruf, Latsol JLPT, Cerita, Surat, dan Obrolan**:

1. **Bar atas: menempel di atas di HP, ikut di dalam blok di desktop.** Di lebar 1024 px ke atas, layar satu langkah adalah satu blok di tengah layar, dan bar atasnya bagian dari blok itu (`docs/Pedoman_Tata_Letak_Soal_atum.md` bagian 11, dijaga `tests/e2e/desktop-block.spec.ts`).
   - Kiri: tombol tutup (`X`).
   - Tengah: bilah kemajuan (`ProgressBar`) yang jelas dan proporsional (bukan ikon mungil 12 px yang mengambang di ruang kosong).
   - Kanan: indikator ringkas sesuai mode (sisa detik untuk Kilat, nomor soal atau pill timer untuk Latsol/Ujian, tombol lapor untuk Paw).
   - Tidak boleh ada duplikasi indikator yang sama di dua tempat (misalnya `Soal 13/13` tampil dobel di bar atas dan panel kanan).
2. **Permukaan kartu soal dan tombol pilihan kontras dari latar.**
   - Semua tombol pilihan, ubin susun kalimat, kartu pasangan, dan kartu arti memakai permukaan `--color-surface` (putih di mode terang) agar terpisah tegas dari latar krem.
   - Ruang atas antara bar kemajuan, judul soal, dan isi soal lega (tidak menumpuk di atas).
3. **Skala huruf adaptif (tidak dipukul rata).**
   - Judul perintah soal tenang di `18 px` (`--type-question`) di HP.
   - Pilihan Jepang menyesuaikan panjang kalimat (`22 / 20 / 18 / 16 px` di HP, `22 / 20 / 18 px` di desktop). Pilihan Latin panjang turun ke `14 px`.
   - Kalimat panjang tidak boleh mepet pinggir kartu atau mendorong tombol keluar layar 360 × 640.
4. **Status jawaban terkunci di tempat.**
   - Begitu pengguna menjawab soal pilihan, seluruh pilihan tetap di posisinya (tidak menghilang atau bergeser): jawaban benar hijau, pilihan salah merah, sisanya redup.
   - Soal isian (L09) memakai Opsi B: kartu arti putih terpisah di atas, kalimat dengan rumpang berlebar tetap, dan kisi pilihan 2×2.
5. **Popup umpan balik (`FeedbackPanel`) seragam dan ringkas (Penyelarasan G21).**
   - Semua soal pilihan (termasuk **Latsol JLPT**) memakai `FeedbackPanel` mode `compact` yang seragam dengan Paw: tampil di ruang cadangan bawah tanpa menggeser soal dan tanpa kartu jawaban benar terpisah. Di samping kucing boleh ada satu baris: arti kata, atau alasan pola yang dilatih (Keputusan bagian 1, "Petunjuk saat salah jawab").
   - Soal susun dan ketik Fukuoka menandai bagian jawaban benar yang berbeda dari jawaban pengguna (hijau dan garis bawah), lalu satu baris alasan kalau polanya yang salah.
   - Khusus Latsol JLPT, tautan singkat `Pelajari di Paw X` (dan 1 baris catatan inti bila diperlukan) dibuat ringkas agar tinggi lembar tetap setara Paw dan tidak menutupi pilihan terakhir.

---

## 3. Standar Umpan Balik Suara, Haptic, dan Audio

1. **Haptic dan bunyi wajib aktif di seluruh mode latihan.**
   - Setiap jawaban benar, jawaban salah, combo, dan selesai sesi di **semua layar** (Paw, Ulangan, Huruf, Kata, Kilat, Latsol, Cerita, Surat, Obrolan) wajib memanggil `audioService.cue('correct' | 'wrong' | 'combo' | 'done' | 'celebrate')` dengan menghormati setelan pengguna (`sfx` dan `haptics`).
2. **Auto audio konsisten di soal berdasar suara dan tes cepat.**
   - Di Tantangan Kilat (60 detik) maupun sesi latihan biasa, setiap soal yang memiliki teks Jepang (termasuk `L02` dan `L03`) memutar audio otomatis saat `autoAudio` aktif, dan seluruh daftar soal sesi sudah di-preload sebelumnya.
3. **Audio harus terasa instan (Zero Delay).**
   - Seluruh layar bersuara (termasuk Cerita, Surat, Latsol, dan Tantangan Kilat) wajib memanggil `audioService.preload(...)`.
   - Klip aktif yang diketuk pengguna selalu memotong antrean paling depan (tidak antre di belakang preload latar).
   - 3 sampai 5 klip terdepan langsung di-decode ke `AudioBuffer` di muka (`pre-decode`), bukan sekadar diunduh byte mentahnya.
   - Klip suara yang sudah terunduh disimpan di `Cache API` browser (`atum-voice-clips-v1`) agar pemutaran ulang maupun kunjungan berikutnya instan `0 ms`.
4. **Konsonan awal lembut tidak boleh terpotong.**
   - Pemotongan hening awal (`speechStart`) memakai ambang lembut (`-55 dB`) dengan `LEAD_PAD` minimal `45 ms` agar awal bunyi `r`, `h`, `f`, `s` (seperti `ryugakusei`) tetap utuh 100%.
5. **Aturan rekaman Azure (`scripts/voice/shared.mjs`).**
   - Kata tunggal yang mengandung `は` atau `へ` (bukan partikel) wajib dikirim ke Azure dalam bentuk Katakana (misalnya `ハナタバ`) agar tidak pernah salah dibaca menjadi `wa` (`wanataba`) atau `e`.

---

## 4. Standar Layar Hasil, Perayaan, dan Target Harian

1. **Rasa perayaan setara Paw di semua tes dan latihan.**
   - Layar selesai di **Tantangan Kilat**, **Kilat Huruf**, dan **Latsol JLPT** tidak boleh berupa teks polos di ruang kosong.
   - Wajib memiliki keseruan yang seragam dengan Paw: `Sparkburst` di belakang kucing, ekspresi kucing sesuai hasil (`cheer` / `happy` / `wave`), judul/pujian yang hidup, **kartu statistik putih berbingkai** (Skor, Rekor/Akurasi, XP), serta tombol aksi bawah yang terpusat dan rapi di desktop maupun HP.
2. **Layar target harian (`Goal reached`) tidak boleh mengulang setelah tuntas.**
   - Layar `GoalStep` hanya ditampilkan sampai sesi yang benar benar menaikkan atau menuntaskan target harian (`outcome.goal.before < outcome.goal.target`).
   - Pada sesi berikutnya di hari yang sama setelah target sudah tercapai (`before >= target`), layar `4/4 Goal reached` langsung dilewati (berlaku di `Summary`, `FlashChallenge`, dan `Milestone`).

---

## 5. Standar Tab Review / Ulangan, Rangkuman Pola, dan Simulasi JLPT

### Rangkuman Pola yang Sudah Dipelajari (Masukan Langsung Pengguna v1.1.0)

1. **Kebutuhan nyata:** Huruf sudah punya papan di Tab Huruf dan kosakata sudah punya papan di Tab Kata, tetapi pola tata bahasa yang sudah dipelajari di Paw belum punya halaman rangkuman sendiri.
2. **Isi rangkuman:** Menarik langsung data pola dari `content/paw-*.json` (dikelompokkan per kota dan Paw, mengikuti progres yang sudah dipelajari, lengkap dengan kolom cari cepat). Tiap baris menampilkan kegunaan pola dulu ("Buat bilang suka dan tidak suka", dari `content/pattern-uses.json` buatan generator), lalu rumusnya; aturan panjang tidak ditaruh di daftar. Tanpa bar progres: jumlah pola ada di tombol Dipelajari dan Semua, atau di samping kolom cari kalau semua sudah dipelajari. Pencarian juga membaca kegunaan, dan satu baris kecil menjelaskan kode N, V, dan A. Judul Paw boleh dua baris dan tidak dipotong (keputusan pemilik 23 Desember 2026); saat diketuk membuka lembar detail berisi penjelasan aturan, contoh kalimat beserta tombol dengar audio, dan pintasan ke Paw asalnya.
3. **Penempatan (keputusan pemilik):** Ditempatkan di dalam **Tab Ulangan** sebagai bagian dari rekonstruksi Tab Ulangan (tanpa menambah tab bawah baru agar navigasi tetap bersih), sehingga pengguna dapat meninjau semua pola yang sudah dipelajari langsung dari halaman ulangan.

### Tab Review / Ulangan (Segmen `Ulangan`)

1. **Hero Ulangan informatif dan ramah:** Menampilkan jumlah jatuh tempo, rincian singkat (kata lemah atau perkiraan durasi 1 sesi), dan CTA utama yang jelas tepat di bawahnya, bersebelahan dengan tombol Latihan (tanpa gelembung kucing sejak 23 Desember 2026).
2. **Mode Latihan langsung terlihat:** Tampil sebagai **grid kartu 2 kolom** yang langsung bisa diklik (Lemah, Dengar, Tanpa Bantuan, Pasangkan, Tantangan Kilat), bukan tersembunyi di accordion `<details>` tertutup.
3. **Grafik Tingkat Hafalan (`BarChart`) di posisi utama:** Ditampilkan di atas daftar kosakata agar kesehatan hafalan langsung terbaca saat membuka tab.
4. **Daftar Kosakata ringkas dan bisa dicari:** Dilengkapi kolom cari cepat agar pengguna mudah mencari butir tertentu tanpa menggulir ribuan baris.

### Segmen `Ujian` dan halaman `/ujian/jlpt`

1. **Segmen `Ujian` berisi latihan dan pintu ke simulasi:** kartu JLPT dengan Latihan soal per level (empat jenis) dan tombol ke simulasi, kartu JFT, Buku Paw, dan riwayat ujian.
2. **`/ujian/jlpt` hanya untuk simulasi:** pilih level, penjelasan singkat, tombol mulai, dan contoh soal. Di desktop layar ini satu blok di tengah, paling lebar 560 px.

### Layar Simulasi JLPT (`ExamMode`)

1. **Header sejajar area ujian (maks. `900 px`):** Berisi tombol tutup (`X`), nama bagian aktif (misalnya "Bagian 3, Mendengar"), bilah progres yang jelas dan terbaca (menggantikan deretan paw 12 px yang terlalu kecil), serta **pill timer berbingkai** yang menonjol (berubah merah saat sisa `<3 menit`).
2. **Layout adaptif sesuai jenis bagian:**
   - **Bagian Kosakata, Tata Bahasa, Membaca:** 2 kolom sejajar di desktop (soal di kiri + panel `NumberGrid` dan ringkasan terjawab/ditandai di kanan).
   - **Bagian Mendengar (Listening):** **1 kolom terpusat yang fokus** (`max-width: 560px`) tanpa kartu samping kosong yang janggal, kartu status audio yang jelas, 3 kartu pilihan angka `1 / 2 / 3` yang proporsional, tombol utama solid, dan tombol `Lewati` berjenis ghost yang tenang di bawahnya.

---

## 6. Standar Kurikulum (Penyelarasan G21, G36, dan G3)

1. **G3 ketat di semua Paw (1 sampai 168, dan 96 Paw N2 yang belum rilis):** tidak ada kata lama yang dikenalkan ulang tanpa penanda `newSense: true`, tanpa pengecualian.
2. **G21 selaras dengan PR #270:** Lembar salah soal pilihan dibuat ringkas (pilihan benar hijau dan pilihan salah merah tetap terkunci di tempat, tanpa kartu jawaban benar terpisah), soal yang salah tetap diulang sekali di sesi yang sama (G16).
3. **G36 selaras dengan aplikasi sekarang dan G45:** Saat Furigana Nyala, furigana tampil sejajar per kanji (jukugo ruby JIS X 4051) untuk kanji yang belum dipelajari, dan **otomatis hilang pada kanji yang sudah dipelajari** agar kemampuan baca terasah. Saat Mati, seluruh furigana tersembunyi (tetap bisa diketuk).

---

## 7. Standar Performa, Kode, dan Daftar Periksa Wajib Sebelum PR

1. **Nol komputasi O(N²) sinkron saat pindah tab.** Pencarian pasangan kata mirip (`findConfusableWordPairs`) memakai indeks `Map` O(N) dan status tombol (`wordConfusableAvailable`) langsung berhenti pada pasangan valid pertama (`<2 ms` saat klik Tab Kata).
2. **Keamanan dan kebersihan repo:** Nol berkas `.env*` di git, tidak pernah mengubah data pengguna, pembayaran, `wrangler.jsonc`, atau pengaturan Cloudflare dan Supabase tanpa persetujuan pemilik.
3. **Daftar Periksa Wajib Sebelum PR (PR Gate):**
   - [ ] `npm run typecheck` lulus
   - [ ] `npm run lint` lulus (termasuk `Semua token CSS terdefinisi.`)
   - [ ] `npx prettier --check --ignore-unknown` lulus untuk berkas yang berubah
   - [ ] `npm run check:content` lulus (`Konten valid`, 0 pelanggaran G3/G10/G44/G45/G46/G47/Cetak Biru, 0 klip diputar hilang)
   - [ ] `npm run build` dan `npm run check:load` lulus
   - [ ] Untuk perubahan UI: diuji visual di **desktop 1280 × 800** dan **HP 375 × 660 / 360 × 640** (mode terang dan gelap), cek bunyi/haptic cue, cek tidak ada overflow maupun indikator dobel, dan perbarui tes E2E terkait.
