# PRD Fase 1: Mockup Interaktif Manabi

| Keterangan | Isi |
|---|---|
| Produk | Manabi (nama kerja), aplikasi web belajar bahasa Jepang dari nol |
| Dokumen | Product Requirements Document, Fase 1: Mockup Interaktif |
| Versi | 1.0 |
| Tanggal | 25 September 2026 |
| Pemilik | Hamzah Abdussalam |
| Pelaksana | Claude Code |
| Dokumen terkait | Master_Konsep_Kurikulum_V1_Manabi.md, Catatan_Sistem_Fase2_Manabi.md |

## 1. Ringkasan

Fase 1 adalah pembuatan mockup interaktif: aplikasi web yang bisa diklik dan dicoba seperti aplikasi sungguhan, tetapi belum terhubung ke backend. Semua data memakai konten contoh dan status pengguna disimulasikan di perangkat.

Tujuannya ada tiga: memvalidasi alur belajar sebelum membangun sistem penuh, menyiapkan fondasi komponen yang akan dipakai lagi di Fase 2, dan menghasilkan sesuatu yang layak ditampilkan di portofolio.

Rincian konsep produk, kurikulum, dan jenis latihan ada di dokumen Master Konsep. PRD ini fokus pada apa yang harus dibangun di fase mockup dan bagaimana tampilannya.

## 2. Tujuan Fase Mockup

1. Seluruh alur utama bisa dicoba dari awal sampai akhir: onboarding, pelajaran pertama, ajakan login, beranda, pelajaran berikutnya, ulangan, profil.
2. Tujuh jenis latihan MVP (L01 sampai L07) berfungsi penuh dengan konten contoh.
3. Tampilan nyaman di HP dengan lebar layar 360 sampai 430 px, dan tetap rapi di laptop.
4. Kode disusun sedemikian rupa sehingga di Fase 2 cukup mengganti lapisan data dan audio, tanpa membongkar tampilan.

## 3. Lingkup

### 3.1 Masuk lingkup Fase 1

- Semua layar di Bagian 8 beserta navigasinya.
- Komponen latihan L01 sampai L07, lembar umpan balik benar dan salah, serta ringkasan pelajaran.
- Konten contoh: Unit H1 lengkap (4 pelajaran) dan Unit 3 Pelajaran 2. Unit lain tampil di peta dengan status contoh.
- Simulasi login (tombol Google dan email tampil dan bisa diklik, tetapi tidak benar benar login).
- Simulasi progres, XP, streak, target harian, dan antrean ulangan, disimpan di penyimpanan lokal browser.
- Mode demo untuk berganti status pengguna dengan cepat (lihat Bagian 11).
- Audio sementara memakai suara bawaan browser (Web Speech API, bahasa ja-JP).

### 3.2 Di luar lingkup Fase 1

- Firebase, autentikasi sungguhan, dan database. Semua ini dikerjakan di Fase 2.
- File audio hasil Google Cloud Text to Speech.
- Mode offline dan instalasi PWA.
- Latihan L08 (menulis dengan jari) dan L09 (isi partikel).
- Konten lengkap Tahap 0 dan Tahap 1.
- Mode gelap. Boleh disiapkan lewat design token, tetapi tidak wajib tampil.

## 4. Batasan Teknis untuk Claude Code

Pemilihan stack diserahkan ke Claude Code, dengan batasan berikut:

1. Aplikasi web satu halaman (SPA) berbasis komponen, disarankan memakai TypeScript.
2. Harus mudah dijadikan PWA dan dihubungkan ke Firebase di Fase 2.
3. Ringan di HP: tanpa library UI atau animasi yang besar. Animasi cukup dengan CSS.
4. Konten kurikulum disimpan sebagai file JSON di dalam proyek, mengikuti skema di Bagian 10.
5. Akses data progres dibungkus dalam satu lapisan layanan, misalnya `progressService`, dengan implementasi lokal di Fase 1. Di Fase 2 implementasinya diganti ke Firestore tanpa mengubah komponen.
6. Pemutaran audio dibungkus dalam `audioService` dengan fungsi seperti `play(audioText, audioId)`. Fase 1 memakai Web Speech API, Fase 2 memakai file audio.
7. Autentikasi dibungkus dalam `authService` dengan status `guest`, `linked`, dan `signedOut`, supaya alur login di Fase 2 tinggal disambungkan.
8. Seluruh teks antarmuka dalam bahasa Indonesia dan dikumpulkan di satu file teks agar mudah diubah.
9. Sebelum mulai menulis kode, Claude Code mengusulkan stack dan struktur folder lalu menunggu persetujuan.

## 5. Arah Desain Visual

Nuansa yang dituju: ceria tapi rapi. Terasa ramah dan memotivasi seperti aplikasi game, namun tetap bersih dan tidak ramai. Warna diambil dari nuansa Jepang yang hangat: merah bata (beni), biru nila (ai), dan krem kertas washi.

Catatan: arah ini masih usulan dan bisa diubah sebelum pengerjaan dimulai.

### 5.1 Warna

| Token | Nilai | Kegunaan |
|---|---|---|
| `primary` | #E0533D | Tombol utama, node aktif, aksen |
| `primary-dark` | #B8402D | Bayangan tombol, status ditekan |
| `secondary` | #2F4B7C | Judul tahap, elemen navigasi aktif |
| `background` | #FFF9F2 | Latar halaman |
| `surface` | #FFFFFF | Kartu dan lembar |
| `text` | #1F2430 | Teks utama |
| `text-muted` | #6B7280 | Teks pendukung |
| `success` | #2E9D6A | Jawaban benar, progres selesai |
| `error` | #D64545 | Jawaban salah |
| `warning` | #E8A33D | Streak, peringatan ringan |
| `locked` | #D9D4CC | Node dan konten terkunci |
| `border` | #EDE6DC | Garis kartu dan pilihan jawaban |

### 5.2 Tipografi

- Huruf Latin: Plus Jakarta Sans (Google Fonts), dengan cadangan font sistem.
- Huruf Jepang: font sistem dengan urutan "Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif. Tidak perlu memuat font Jepang dari luar.
- Ukuran: teks isi 16 px, label kecil 13 px, judul layar 22 px, judul kartu 18 px.
- Huruf Jepang di area soal dibuat besar: kana tunggal 64 px, kata 32 px, kalimat 24 px.

### 5.3 Bentuk dan gerak

- Sudut membulat: kartu 16 px, tombol 12 px, pilihan jawaban 12 px.
- Tombol utama memiliki bayangan bawah padat 4 px dengan warna `primary-dark` dan turun 2 px saat ditekan, sehingga terasa seperti tombol fisik.
- Jarak dasar 4 px, dengan kelipatan 8, 12, 16, 24, dan 32.
- Animasi singkat 150 sampai 250 ms: lembar umpan balik naik dari bawah, node aktif berdenyut pelan, konfeti sederhana di layar lulus unit.
- Ikon garis sederhana. Emoji boleh dipakai untuk streak (🔥), XP (⚡), dan lencana.
- Belum ada maskot di Fase 1. Ruang ilustrasi diisi bentuk sederhana atau emoji.

## 6. Arsitektur Informasi dan Navigasi

Navigasi utama memakai bar bawah dengan empat tab:

| Tab | Isi |
|---|---|
| Belajar | Beranda dan peta perjalanan (S04) |
| Ulangan | Ringkasan antrean ulangan dan tombol mulai (S11) |
| Kana | Tabel hiragana dan katakana (S13) |
| Profil | Statistik, lencana, dan akses pengaturan (S12, S14) |

Bar bawah disembunyikan saat pengguna berada di dalam pelajaran, ulangan, onboarding, dan layar login. Di layar lebar (di atas 768 px), konten berada di kolom tengah dengan lebar maksimal 480 px dan bar navigasi tetap di bawah kolom tersebut.

Peta layar:

- S01 Selamat Datang
  - S02 Onboarding (3 langkah)
    - S03 Tes Penempatan (opsional)
  - S10 Masuk atau Daftar
- S04 Beranda
  - S05 Detail Unit
    - S06 Kartu Penjelasan, S07 Pemutar Pelajaran, S08 Ringkasan Pelajaran
      - S09 Ajakan Login
      - S15 Lulus Unit atau Tahap
- S11 Ulangan
- S13 Tabel Kana
- S12 Profil
  - S14 Pengaturan

## 7. Alur Pengguna Utama

### Alur A: Pengguna baru

S01 Selamat Datang, tekan "Mulai belajar" → S02 Onboarding tiga langkah → langsung masuk pelajaran H1 Pelajaran 1 (S06 dan S07) → S08 Ringkasan → S09 Ajakan Login → S10 Masuk atau Daftar → S04 Beranda.

Jika di S09 pengguna memilih "Nanti saja", ia tetap masuk ke Beranda sebagai tamu. Banner tamu tampil di Beranda, dan saat ia mencoba membuka pelajaran kedua, S10 muncul sebagai syarat untuk melanjutkan.

### Alur B: Pengguna lama

S01 → tekan "Saya sudah punya akun" → S10 → S04 Beranda.

### Alur C: Belajar harian

S04 → ketuk node unit aktif → S05 Detail Unit → "Mulai" → S06 dan S07 → S08 → kembali ke S04 dengan progres node, XP, dan target harian yang sudah diperbarui. Jika pelajaran terakhir di unit selesai, S15 tampil lebih dulu.

### Alur D: Ulangan

S04 kartu ulangan atau tab Ulangan → S11 → sesi ulangan memakai pemutar S07 → ringkasan ulangan (varian S08) → S04.

### Alur E: Sudah bisa kana

Di langkah 3 onboarding, pengguna memilih "Sudah bisa hiragana" atau "Sudah bisa hiragana dan katakana" → S03 Tes Penempatan → hasil dan titik mulai → pelajaran pertama di titik tersebut → lanjut seperti Alur A mulai S08.

## 8. Spesifikasi Layar

### S01 Selamat Datang

- Ilustrasi atau huruf besar まなび sebagai visual utama.
- Judul: "Belajar bahasa Jepang dari nol, 10 menit sehari."
- Subjudul singkat tentang huruf, kosakata, dan percakapan dasar.
- Tombol utama "Mulai belajar" dan tombol teks "Saya sudah punya akun".

### S02 Onboarding

Tiga langkah dengan indikator langkah di atas dan tombol kembali.

1. "Kenapa kamu belajar bahasa Jepang?" Pilihan: Budaya dan hiburan, Kerja atau magang di Jepang, Studi, Penasaran saja.
2. "Berapa target belajarmu setiap hari?" Pilihan: Santai (1 pelajaran), Normal (2 pelajaran, ditandai "disarankan"), Serius (4 pelajaran).
3. "Seberapa kenal kamu dengan huruf Jepang?" Pilihan: Belum sama sekali, Sudah bisa hiragana, Sudah bisa hiragana dan katakana.

Pilihan berbentuk kartu besar yang bisa diketuk. Tombol "Lanjut" aktif setelah memilih.

### S03 Tes Penempatan

- Dua bagian: 8 soal hiragana, lalu 8 soal katakana (bagian kedua hanya jika pengguna memilih "hiragana dan katakana").
- Semua soal berjenis L01 dan tidak menampilkan umpan balik per soal agar cepat.
- Tombol "Saya tidak tahu" tersedia di setiap soal.
- Aturan hasil: benar minimal 7 dari 8 hiragana → mulai dari Unit H8. Jika juga benar minimal 7 dari 8 katakana → mulai dari Unit 1. Di bawah itu → mulai dari Unit H1.
- Layar hasil: "Kamu bisa mulai dari Unit H8: Katakana Bagian 1" dengan tombol "Mulai" dan tombol teks "Mulai dari awal saja".
- Unit yang dilewati ditandai selesai di peta.

### S04 Beranda dan Peta Perjalanan

Bagian atas (tetap terlihat saat menggulir):

- Kiri: logo teks まなび.
- Kanan: streak (🔥 angka) dan total XP (⚡ angka). Ketuk streak memunculkan penjelasan singkat.
- Jika tamu: banner tipis "Kamu belum login. Simpan progresmu" dengan tombol "Masuk".

Kartu target harian: cincin progres dengan teks "1 dari 2 pelajaran hari ini". Saat target tercapai, cincin penuh berwarna `success` dengan teks "Target hari ini tercapai!".

Kartu ulangan: "12 item siap diulang" dengan tombol "Mulai ulangan". Jika kosong: "Semua ulangan beres. Cek lagi nanti ya." tanpa tombol.

Peta perjalanan:

- Dikelompokkan per tahap. Setiap tahap diawali banner berwarna `secondary` berisi nama tahap dan progres, misalnya "Tahap 0: Huruf dan Bunyi, 3 dari 10 unit".
- Unit tampil sebagai node bulat berdiameter 64 px yang tersusun zigzag ringan, dengan label unit di bawahnya.
- Status node: terkunci (warna `locked`, ikon gembok), tersedia, sedang berjalan (cincin progres di sekeliling node, berdenyut, label "Lanjut"), selesai (warna `success`, ikon centang), dan unit ujian tahap (ikon piala).
- Ketuk node yang tidak terkunci membuka S05. Ketuk node terkunci menampilkan pesan "Selesaikan unit sebelumnya dulu".
- Tahap 0 dan Tahap 1 tampil penuh. Tahap 2 dan 3 tampil sebagai banner terkunci dengan label "Segera hadir".
- Saat Beranda dibuka, halaman otomatis menggulir ke node aktif.

### S05 Detail Unit

Lembar dari bawah (bottom sheet) berisi:

- Kode dan judul unit, misalnya "H1 · Kenalan dengan Bahasa Jepang".
- Tujuan unit dalam satu kalimat.
- Daftar pelajaran dengan status masing masing (selesai, berikutnya, terkunci) dan perkiraan durasi.
- Tombol utama "Mulai" atau "Lanjutkan" yang membuka pelajaran berikutnya. Pelajaran yang sudah selesai bisa diketuk untuk diulang dan tetap mendapat XP.

### S06 Kartu Penjelasan

Tampil di awal pelajaran yang memperkenalkan materi baru. Bisa berisi beberapa kartu yang digeser atau ditekan "Lanjut".

- Kartu kana: huruf besar di tengah, romaji di bawahnya (sesuai aturan romaji unit), tombol dengar, dan satu kata contoh.
- Kartu tata bahasa: judul pola, penjelasan maksimal tiga kalimat, dan dua atau tiga contoh kalimat Jepang beserta artinya. Setiap contoh memiliki tombol dengar.
- Indikator titik di bawah untuk jumlah kartu.

### S07 Pemutar Pelajaran

Kerangka yang dipakai semua jenis latihan.

- Atas: tombol tutup (X) dan bilah progres. Menekan X memunculkan konfirmasi "Keluar dari pelajaran? Progres pelajaran ini tidak disimpan."
- Tengah: instruksi soal (misalnya "Pilih bunyi yang tepat"), area soal, dan area jawaban. Detail per jenis ada di Bagian 9.
- Bawah: tombol "Periksa" yang nonaktif sampai pengguna memilih atau mengisi jawaban.
- Setelah diperiksa, lembar umpan balik naik dari bawah:
  - Benar: latar hijau muda, ikon centang, kalimat pujian acak dari daftar microcopy, tombol "Lanjut".
  - Salah: latar merah muda, teks "Belum tepat", jawaban yang benar, penjelasan singkat bila tersedia, tombol "Lanjut".
- Soal yang dijawab salah dimasukkan lagi ke akhir antrean. Sebelum soal ulangan pertama muncul, tampil penanda singkat "Yuk, ulangi yang tadi salah". Pelajaran selesai setelah semua soal dijawab benar, dengan batas maksimal dua kali pengulangan per soal.
- Di laptop: tombol angka 1 sampai 4 memilih jawaban, Enter untuk memeriksa dan melanjutkan.

### S08 Ringkasan Pelajaran

- Judul "Pelajaran selesai!" dengan animasi ringan.
- Tiga kartu statistik: XP didapat, akurasi (persen jawaban benar pada percobaan pertama), dan waktu belajar.
- Daftar item baru yang masuk antrean ulangan, misalnya "5 huruf baru ditambahkan ke ulanganmu".
- Progres target harian yang diperbarui.
- Tombol "Lanjut". Untuk ulangan, varian ini menampilkan jumlah item yang naik level.

### S09 Ajakan Login

Modal yang muncul setelah pelajaran pertama selesai, dan setiap kali tamu mencoba membuka pelajaran kedua.

- Judul: "Simpan progresmu"
- Isi: "Buat akun gratis supaya progres, streak, dan ulanganmu tidak hilang dan bisa dibuka di perangkat lain."
- Tombol "Lanjut dengan Google", tombol "Pakai email", dan tombol teks "Nanti saja".
- Tombol "Nanti saja" hanya tampil saat modal muncul setelah pelajaran pertama. Saat muncul sebagai syarat membuka pelajaran kedua, modal hanya bisa ditutup untuk kembali ke Beranda.

### S10 Masuk atau Daftar

- Tombol "Lanjut dengan Google".
- Pemisah "atau".
- Form email: tab "Daftar" (nama, email, kata sandi) dan tab "Masuk" (email, kata sandi), serta tautan "Lupa kata sandi?".
- Validasi dasar di sisi tampilan: format email, kata sandi minimal 8 karakter, pesan kesalahan di bawah kolom.
- Di Fase 1 semua tombol langsung berhasil setelah jeda singkat sebagai simulasi, lalu status berubah dari tamu menjadi terhubung.

### S11 Ulangan

- Kartu besar berisi jumlah item siap diulang, dikelompokkan per jenis (huruf, kosakata, pola kalimat).
- Tombol "Mulai ulangan". Satu sesi berisi maksimal 15 item.
- Informasi "Ulangan berikutnya: 8 item dalam 3 jam" jika antrean sedang kosong.
- Sesi ulangan memakai pemutar S07 dengan judul "Ulangan" di atas.

### S12 Profil

- Inisial nama dalam lingkaran, nama, dan tanggal bergabung. Jika tamu, tampil "Tamu" dan tombol "Buat akun".
- Kartu statistik: streak saat ini, streak terpanjang, total XP, pelajaran selesai, dan item yang sudah dikuasai.
- Grafik batang XP tujuh hari terakhir.
- Grid lencana. Lencana yang belum didapat tampil abu abu dengan nama dan syaratnya.
- Tombol ke Pengaturan.

### S13 Tabel Kana

- Tab Hiragana dan Katakana.
- Grid lima kolom mengikuti urutan gojūon, lalu bagian dakuten dan youon.
- Setiap sel berisi kana besar dan romaji kecil. Warna latar sel menunjukkan tingkat penguasaan: abu abu (belum dipelajari), oranye muda (level 1 sampai 2), kuning (level 3 sampai 5), hijau (level 6).
- Ketuk sel memutar audio dan membuka lembar kecil berisi contoh kata. Sel yang belum dipelajari tetap bisa diketuk untuk didengar.

### S14 Pengaturan

- Target harian: Santai, Normal, Serius.
- Putar audio otomatis: aktif atau nonaktif.
- Efek suara: aktif atau nonaktif.
- Getaran: aktif atau nonaktif.
- Furigana: tampil terkunci dengan keterangan "Tersedia setelah Tahap 2".
- Akun: status (Tamu atau terhubung dengan Google/email), tombol Keluar.
- Mode demo (hanya di Fase 1, lihat Bagian 11).
- Tentang aplikasi dan atribusi sumber data.

### S15 Lulus Unit atau Tahap

- Animasi konfeti sederhana.
- "Unit H1 selesai!" atau, untuk ujian tahap, "Tahap 0 selesai! Kamu mendapat lencana Penakluk Kana".
- XP tambahan dan lencana yang didapat.
- Tombol "Lanjut ke unit berikutnya" dan tombol teks "Kembali ke peta".

### Status umum

Setiap layar yang memuat data menyiapkan tiga status: memuat (kerangka abu abu, bukan spinner penuh layar), kosong, dan gagal (pesan singkat dengan tombol "Coba lagi"). Di Fase 1 status memuat dan gagal cukup bisa dipicu dari mode demo.

## 9. Spesifikasi Komponen Latihan

| Kode | Instruksi | Area soal | Area jawaban | Aturan benar |
|---|---|---|---|---|
| L01 | Pilih bunyi yang tepat | Satu kana besar | 4 tombol romaji dalam grid 2x2 | Pilihan sama dengan `answer` |
| L02 | Dengarkan, lalu pilih hurufnya | Tombol speaker besar, audio diputar otomatis sekali. Tombol putar lambat di sampingnya | 4 tombol kana dalam grid 2x2 | Pilihan sama dengan `answer` |
| L03 | Apa artinya? | Kata atau kalimat Jepang dengan tombol dengar | 3 atau 4 tombol arti bahasa Indonesia, disusun vertikal | Pilihan sama dengan `answer` |
| L04 | Pilih bahasa Jepangnya | Kalimat bahasa Indonesia | 3 atau 4 tombol teks Jepang, disusun vertikal | Pilihan sama dengan `answer` |
| L05 | Pasangkan yang cocok | Tidak ada | Dua kolom berisi 4 sampai 5 kartu. Ketuk satu kiri dan satu kanan untuk memasangkan | Semua pasangan benar. Pasangan salah bergetar merah sebentar lalu terlepas |
| L06 | Susun kalimat ini | Kalimat bahasa Indonesia | Area jawaban bergaris di atas, bank potongan kata di bawah. Ketuk potongan untuk memindahkan, ketuk lagi untuk mengembalikan | Urutan potongan sama dengan `tokens` |
| L07 | Ketik dalam hiragana | Petunjuk dalam bahasa Indonesia | Kolom teks. Ketikan romaji otomatis berubah menjadi kana. Keyboard Jepang juga diterima | Hasil setelah normalisasi cocok dengan salah satu nilai di `accept` |

Catatan tambahan:

- L05 tidak memakai tombol "Periksa". Soal dianggap selesai saat semua pasangan cocok, lalu tombol "Lanjut" muncul. Jika ada pasangan salah, soal tetap dihitung salah untuk akurasi tetapi tidak diulang.
- L07 memakai library konversi romaji ke kana, misalnya WanaKana. Normalisasi: hapus spasi di awal dan akhir, samakan lebar karakter, abaikan tanda baca 。 dan ？ di akhir.
- Tombol pilihan memiliki tiga status: normal, dipilih (garis tepi `secondary` tebal), dan dinonaktifkan setelah diperiksa. Setelah diperiksa, jawaban benar ditandai hijau dan pilihan salah ditandai merah.
- Urutan pilihan jawaban diacak setiap kali soal tampil.
- Romaji mengikuti aturan unit: H1 dan H2 selalu tampil, H3 dan H4 tersembunyi tetapi bisa diketuk untuk dibuka, mulai H5 tidak ada. Di data, aturan ini diatur lewat properti `romajiMode` pada unit.

## 10. Konten Dummy

### 10.1 Skema data

Konten disimpan sebagai JSON. Skema yang sama akan dipakai di Fase 2, jadi harus diikuti dengan konsisten.

File `content/items.json` berisi kamus item yang bisa diulang:

```json
[
  { "id": "kana:hira:a", "type": "kana", "jp": "あ", "romaji": "a", "audioText": "あ" },
  { "id": "vocab:hon", "type": "vocab", "jp": "ほん", "kana": "ほん", "romaji": "hon", "meaning": "buku", "audioText": "ほん" },
  { "id": "pattern:kore-wa", "type": "pattern", "jp": "これは〜です", "meaning": "Ini adalah ~", "audioText": "これはほんです" }
]
```

File `content/units/h1.json` berisi satu unit beserta pelajarannya:

```json
{
  "id": "h1",
  "stage": 0,
  "order": 1,
  "code": "H1",
  "title": "Kenalan dengan Bahasa Jepang",
  "goal": "Mengenal tiga aksara Jepang dan membaca vokal serta baris ka",
  "romajiMode": "always",
  "lessons": [
    {
      "id": "h1-l1",
      "title": "Vokal あいうえお",
      "type": "intro",
      "cards": [
        { "kind": "text", "title": "Tiga aksara Jepang", "body": "Bahasa Jepang ditulis dengan hiragana, katakana, dan kanji. Kita mulai dari hiragana." },
        { "kind": "kana", "itemId": "kana:hira:a", "example": { "jp": "あさ", "meaning": "pagi" } }
      ],
      "questions": [
        { "id": "q1", "type": "L01", "prompt": { "jp": "あ" }, "choices": ["a", "i", "u", "o"], "answer": "a", "items": ["kana:hira:a"] },
        { "id": "q2", "type": "L02", "audioText": "う", "choices": ["あ", "い", "う", "え"], "answer": "う", "items": ["kana:hira:u"] },
        { "id": "q3", "type": "L05", "pairs": [["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"]], "items": ["kana:hira:a", "kana:hira:i", "kana:hira:u", "kana:hira:e", "kana:hira:o"] }
      ]
    }
  ]
}
```

Bentuk soal lain:

```json
{ "id": "q5", "type": "L03", "prompt": { "jp": "これはほんです。", "audioText": "これはほんです" }, "choices": ["Ini buku.", "Itu payung.", "Ini tas.", "Itu buku."], "answer": "Ini buku.", "items": ["vocab:hon", "pattern:kore-wa"] }
{ "id": "q6", "type": "L04", "prompt": { "id": "Itu (jauh) tas." }, "choices": ["あれはかばんです。", "これはかばんです。", "それはかさです。"], "answer": "あれはかばんです。", "items": ["vocab:kaban"] }
{ "id": "q7", "type": "L06", "prompt": { "id": "Ini pena saya." }, "tokens": ["これ", "は", "わたし", "の", "ペン", "です"], "distractors": ["あれ", "か"], "items": ["vocab:pen"] }
{ "id": "q8", "type": "L07", "prompt": { "id": "Ketik: ini (dekat saya)" }, "accept": ["これ"], "items": ["vocab:kore"] }
```

Aturan skema:

- `id` item bersifat tetap dan tidak boleh diubah setelah dipakai, karena menjadi kunci progres ulangan pengguna.
- `items` pada soal menunjukkan item mana yang masuk antrean ulangan saat pelajaran selesai.
- `audioText` ditulis dalam kana agar cara baca tidak salah.
- `explanation` bersifat opsional pada soal, tampil di lembar umpan balik saat jawaban salah.

### 10.2 Isi Unit H1 (lengkap)

| Pelajaran | Judul | Isi |
|---|---|---|
| h1-l1 | Vokal あいうえお | Kartu "Tiga aksara Jepang", lalu kartu kana あ, い, う, え, お. Soal: L01 あ, L01 い, L02 う, L01 え, L01 お, L02 あ, L05 lima vokal, L02 お, L01 う, L02 え |
| h1-l2 | Latihan vokal | Tanpa kartu. 10 soal campuran L01, L02, dan L05 untuk あいうえお, termasuk kata pendek あい (cinta) dan いえ (rumah) dengan L03 |
| h1-l3 | Baris かきくけこ | Kartu kana か, き, く, け, こ. Pola soal sama seperti h1-l1, ditambah L03 untuk あか (merah) dan かお (wajah) |
| h1-l4 | Ulangan unit H1 | 12 soal campuran dari h1-l1 sampai h1-l3. Lulus minimal 80%. Jika lulus, S15 tampil |

Kata contoh pada kartu kana: あさ (pagi), いぬ (anjing), うみ (laut), えき (stasiun), おかし (kue), かさ (payung), きく (mendengar), くつ (sepatu), けさ (tadi pagi), こえ (suara).

### 10.3 Isi Unit 3 Pelajaran 2

Unit 3 "Ini Apa?" dipakai untuk mendemokan latihan tingkat kalimat. Kosakata yang dipakai: これ (ini), それ (itu, dekat lawan bicara), あれ (itu, jauh), ほん (buku), かさ (payung), かばん (tas), ペン (pena), じしょ (kamus), わたし (saya), なん (apa), だれ (siapa).

| No | Jenis | Isi |
|---|---|---|
| 0 | Kartu tata bahasa | これ, それ, あれ dengan contoh これはペンです。 (Ini pena.) |
| 1 | L03 | これはほんです。 → Ini buku. |
| 2 | L03 | それはかさですか。 → Apakah itu payung? |
| 3 | L04 | Itu (jauh) tas. → あれはかばんです。 |
| 4 | L05 | これ, それ, あれ, ほん, かさ dengan artinya |
| 5 | L06 | Ini pena saya. → これ / は / わたし / の / ペン / です |
| 6 | L02 varian kalimat | Audio それはなんですか, pilih teks yang sesuai dari 3 kalimat |
| 7 | L06 | Apakah itu kamus? → それ / は / じしょ / です / か |
| 8 | L07 | Ketik: ini (dekat saya) → これ |
| 9 | L03 | あれはだれのかばんですか。 → Itu tas siapa? |

Unit 1, 2, 4, dan 5 cukup memiliki data judul dan daftar pelajaran untuk ditampilkan di peta dan S05. Jika dibuka, tampilkan pesan "Konten unit ini sedang disiapkan".

## 11. Status Dummy dan Mode Demo

Agar mockup mudah dipresentasikan, Pengaturan memiliki bagian "Mode demo" untuk berganti status pengguna seketika:

| Preset | Kondisi |
|---|---|
| Pengguna baru | Belum onboarding. Membuka aplikasi langsung ke S01 |
| Tamu setelah pelajaran pertama | h1-l1 selesai, status tamu, banner tamu tampil |
| Pelajar aktif | Login, sedang di Unit 3, streak 6 hari, 1.240 XP, 12 item siap diulang, target harian 1 dari 2 |
| Ulangan kosong | Seperti pelajar aktif, tetapi antrean ulangan kosong |
| Uji status | Memicu status memuat dan gagal pada Beranda |

Tersedia juga tombol "Reset semua data". Bagian mode demo hanya tampil di build pengembangan atau saat URL berisi `?demo=1`.

## 12. Microcopy

| Konteks | Teks |
|---|---|
| Umpan balik benar (acak) | Betul! · Mantap! · Keren, lanjut! · Tepat sekali! · Sugoi! |
| Umpan balik salah | Belum tepat. Jawaban yang benar: |
| Penanda soal ulang | Yuk, ulangi yang tadi salah |
| Konfirmasi keluar | Keluar dari pelajaran? Progres pelajaran ini tidak disimpan. · Tombol: Lanjut belajar / Keluar |
| Target tercapai | Target hari ini tercapai! |
| Streak bertambah | Streak kamu jadi 7 hari 🔥 |
| Ulangan kosong | Semua ulangan beres. Cek lagi nanti ya. |
| Node terkunci | Selesaikan unit sebelumnya dulu |
| Konten belum ada | Konten unit ini sedang disiapkan |
| Gagal memuat | Ada yang tidak beres. Coba lagi ya. |

Gaya bahasa: santai dan hangat, menyapa dengan "kamu", tanpa bahasa gaul berlebihan. Kalimat singkat.

## 13. Aksesibilitas dan Responsif

- Rancangan dimulai dari HP (360 px). Diuji juga di 390 px, 430 px, dan desktop.
- Area ketuk minimal 44 x 44 px.
- Kontras teks memenuhi WCAG AA.
- Benar dan salah tidak hanya dibedakan lewat warna, tetapi juga ikon dan teks.
- Semua tombol ikon memiliki label aksesibel dalam bahasa Indonesia.
- Teks Jepang diberi atribut `lang="ja"` agar dibaca dan dirender dengan benar.
- Menghormati pengaturan `prefers-reduced-motion`: animasi dan konfeti dimatikan.
- Tidak ada teks yang lebih kecil dari 13 px.

## 14. Kriteria Penerimaan

Fase 1 dianggap selesai jika semua poin berikut terpenuhi:

1. Alur A sampai E bisa dijalankan dari awal sampai akhir tanpa error di Chrome Android dan Safari iPhone.
2. Tujuh jenis latihan L01 sampai L07 berfungsi sesuai tabel di Bagian 9, termasuk pengulangan soal yang salah.
3. Unit H1 bisa diselesaikan penuh, termasuk ulangan unit dan layar lulus.
4. Unit 3 Pelajaran 2 bisa dimainkan penuh.
5. XP, target harian, streak, dan antrean ulangan berubah sesuai aktivitas dan tetap ada setelah halaman dimuat ulang.
6. Syarat login setelah pelajaran pertama berjalan sesuai S09.
7. Semua preset mode demo berfungsi.
8. Tampilan tidak rusak di lebar 360 px sampai desktop, dan tidak ada gulir ke samping.
9. Lapisan `progressService`, `audioService`, dan `authService` terpisah dari komponen tampilan.
10. Seluruh teks antarmuka berbahasa Indonesia dan terkumpul di satu file.

## 15. Urutan Pengerjaan yang Disarankan

1. Usulan stack dan struktur folder, menunggu persetujuan.
2. Design token, font, dan komponen dasar: tombol, kartu, pilihan jawaban, bilah progres, lembar bawah, modal.
3. Skema konten dan file JSON contoh (Bagian 10).
4. Lapisan layanan versi lokal: progres, audio, dan autentikasi.
5. Pemutar pelajaran S07 dengan L01, L02, L03, dan L04.
6. L05, L06, dan L07.
7. S06, S08, dan S15.
8. S04 dan S05 beserta peta perjalanan.
9. S01, S02, S03, S09, dan S10 beserta alur tamu.
10. S11, S12, S13, dan S14.
11. Mode demo, status memuat dan gagal, aksesibilitas, lalu pengecekan akhir terhadap Bagian 14.

Setiap selesai satu langkah, Claude Code memberi ringkasan singkat dan cara mencobanya sebelum lanjut.

## 16. Cara Memakai Dokumen Ini di Claude Code

1. Buat folder proyek baru dan simpan ketiga dokumen Markdown di folder `docs/`.
2. Buka Claude Code di folder tersebut.
3. Gunakan perintah awal berikut:

```text
Baca docs/PRD_Fase1_Mockup_Manabi.md dan docs/Master_Konsep_Kurikulum_V1_Manabi.md.
Kita akan membangun Fase 1: mockup interaktif sesuai PRD. Jangan pasang backend apa pun.
docs/Catatan_Sistem_Fase2_Manabi.md hanya untuk konteks agar struktur kode siap untuk Fase 2, jangan dikerjakan dulu.
Langkah pertama: usulkan stack, struktur folder, dan rencana kerja mengikuti Bagian 15, lalu tunggu persetujuan saya.
```

4. Setelah stack disetujui, minta Claude Code membuat file `CLAUDE.md` berisi ringkasan aturan proyek (bahasa antarmuka, design token, lapisan layanan, dan larangan memasang backend di Fase 1) agar konsisten di setiap sesi.

## 17. Hal yang Masih Terbuka

1. Nama aplikasi final.
2. Arah visual: usulan di Bagian 5 perlu disetujui atau diubah.
3. Orang yang memeriksa ketepatan konten bahasa Jepang.
4. Hosting untuk pratinjau mockup (misalnya Vercel) jika ingin dibagikan sebagai tautan portofolio.
