# Master Konsep dan Kurikulum V1

Aplikasi Belajar Bahasa Jepang

*Nama kerja sementara: Manabi (まなび)*

**Penyusun:** Hamzah Abdussalam

**Status:** Draf V1, dasar untuk penyusunan PRD dan mockup

**Tanggal:** 25 September 2026

## 1. Ringkasan

Manabi adalah aplikasi web untuk belajar bahasa Jepang dari nol,
dirancang khusus untuk penutur bahasa Indonesia. Pengguna belajar lewat
pelajaran singkat berdurasi 5 sampai 10 menit, dimulai dari hiragana dan
katakana, lalu naik bertahap ke kosakata, pola kalimat, dan kanji dasar.

Target akhir kurikulum V1 adalah kemampuan setara JLPT N5, yang juga
menjadi fondasi untuk JFT Basic (A2). Aplikasi ini dibangun sebagai
proyek pribadi dan portofolio, dengan pengguna awal dari lingkungan
terdekat seperti teman dan keluarga.

Tiga pembeda utama dibanding aplikasi sejenis: **kana dikuasai sejak
awal tanpa bergantung pada romaji**, **penjelasan tata bahasa singkat
dalam bahasa Indonesia**, dan **sistem ulangan berjarak (SRS) yang
menjaga hafalan tetap awet**.

## 2. Latar Belakang dan Masalah

Aplikasi belajar bahasa yang populer saat ini sangat baik dalam
membangun kebiasaan, tetapi untuk bahasa Jepang ada beberapa kelemahan
yang cukup terasa bagi pemula:

- **Terlalu lama bergantung pada romaji.** Pengguna bisa berbulan bulan
  belajar tanpa benar benar lancar membaca kana.

- **Tata bahasa jarang dijelaskan.** Pengguna dipaksa menebak pola,
  sehingga mudah salah paham soal partikel seperti は dan が.

- **Kanji muncul tanpa konteks.** Kanji diperkenalkan acak dan tidak
  terhubung dengan kosakata yang sedang dipelajari.

- **Bahasa pengantar bukan bahasa Indonesia.** Banyak materi yang
  tersedia menggunakan bahasa Inggris, sehingga ada beban terjemahan
  ganda.

Manabi menjawab keempat masalah tersebut dengan kurikulum yang
berurutan, penjelasan yang ringkas, dan bahasa pengantar yang dekat
dengan pengguna.

## 3. Target Pengguna

| **Persona**                          | **Gambaran**                                                        | **Kebutuhan utama**                                                   |
|--------------------------------------|---------------------------------------------------------------------|-----------------------------------------------------------------------|
| Pemula penasaran                     | Suka anime, musik, atau budaya Jepang. Belum pernah belajar formal. | Awal yang mudah, terasa seru, dan cepat merasa ada kemajuan.          |
| Calon pekerja atau pelajar ke Jepang | Sedang menyiapkan diri untuk program kerja, magang, atau studi.     | Jalur yang jelas menuju N5 atau JFT Basic, latihan yang konsisten.    |
| Pernah belajar lalu berhenti         | Pernah hafal kana di sekolah atau kursus, sekarang lupa.            | Bisa loncat materi lewat tes penempatan dan mengulang dengan efisien. |

Asumsi pengguna: mengakses lewat ponsel lebih sering daripada laptop,
belajar di sela waktu luang, dan bahasa sehari hari adalah bahasa
Indonesia.

## 4. Tujuan Produk dan Batasan

### 4.1 Tujuan

1.  Pengguna mampu membaca dan menulis seluruh hiragana dan katakana
    dalam sekitar 3 minggu.

2.  Pengguna memahami pola kalimat dasar dan sekitar 90 kanji setara N5
    setelah menyelesaikan Tahap 3.

3.  Aplikasi layak ditampilkan sebagai portofolio: alur belajar utuh,
    desain rapi, dan konsep produk yang bisa dijelaskan.

### 4.2 Di luar lingkup V1

- Fitur percakapan dengan AI atau penilaian pelafalan otomatis.

- Fitur sosial seperti papan peringkat antar pengguna, pertemanan, atau
  forum.

- Sistem pembayaran dan konten berbayar.

- Aplikasi native Android atau iOS. V1 cukup web yang responsif dan
  nyaman di ponsel.

## 5. Prinsip Desain Belajar

1.  **Kana dulu, romaji secepatnya dilepas.** Romaji hanya muncul di
    empat unit pertama Tahap 0 sebagai jembatan, lalu hilang sepenuhnya.

2.  **Sedikit tapi rutin.** Satu pelajaran berisi 8 sampai 12 soal dan
    selesai dalam 5 sampai 10 menit.

3.  **Paham dulu, baru latihan.** Setiap pola kalimat baru diawali kartu
    penjelasan singkat, cukup satu layar dengan dua atau tiga contoh.

4.  **Semua yang dipelajari akan diulang.** Kana, kosakata, kanji, dan
    pola kalimat masuk ke antrean ulangan berjarak.

5.  **Kesalahan adalah bagian dari belajar.** Tidak ada sistem nyawa
    yang menghentikan pelajaran. Soal yang salah diulang di akhir sesi
    dan masuk antrean ulangan lebih cepat.

6.  **Konteks nyata.** Kosakata dan kalimat diambil dari situasi sehari
    hari seperti belanja di minimarket, naik kereta, atau berkenalan.

## 6. Struktur Konten

Konten disusun dalam empat lapis, dari yang terbesar hingga terkecil:

| **Lapis** | **Penjelasan**                                                              | **Ukuran**                       |
|-----------|-----------------------------------------------------------------------------|----------------------------------|
| Tahap     | Kelompok besar dengan satu tujuan kemampuan. Diakhiri ujian tahap.          | 4 tahap di V1                    |
| Unit      | Satu topik atau situasi, misalnya "Perkenalan diri". Diakhiri ulangan unit. | 10 unit huruf dan 20 unit materi |
| Pelajaran | Satu sesi belajar yang bisa diselesaikan sekali duduk.                      | 4 sampai 6 pelajaran per unit    |
| Soal      | Satu interaksi latihan, misalnya memilih arti atau menyusun kalimat.        | 8 sampai 12 soal per pelajaran   |

### 6.1 Pola pelajaran dalam satu unit

Setiap unit materi (Unit 1 sampai 20) mengikuti pola yang sama agar
pengguna terbiasa dengan ritmenya:

| **Urutan** | **Jenis pelajaran**  | **Isi**                                                               |
|------------|----------------------|-----------------------------------------------------------------------|
| 1          | Kosakata baru        | 6 sampai 10 kata baru beserta audio dan gambar bila ada.              |
| 2          | Pola kalimat         | Kartu penjelasan grammar, lalu latihan menyusun dan memahami kalimat. |
| 3          | Kanji (mulai Unit 6) | Makna, cara baca yang dipakai di unit ini, dan urutan goresan.        |
| 4          | Dengar dan pahami    | Latihan berbasis audio untuk melatih telinga.                         |
| 5          | Cerita pendek        | Dialog atau cerita singkat yang menggabungkan seluruh materi unit.    |
| 6          | Ulangan unit         | Campuran semua jenis soal. Lulus dengan nilai minimal 80%.            |

## 7. Jenis Latihan

Ada sembilan jenis soal di V1. Kode di kolom pertama bisa dipakai
sebagai acuan saat menyusun PRD dan data konten.

| **Kode** | **Nama**                | **Cara kerja**                                                                 | **Dipakai untuk**     |
|----------|-------------------------|--------------------------------------------------------------------------------|-----------------------|
| L01      | Kenali huruf            | Tampil satu kana, pengguna memilih bunyinya dari 4 pilihan.                    | Tahap 0               |
| L02      | Dengar lalu pilih huruf | Audio diputar, pengguna memilih kana yang sesuai.                              | Tahap 0               |
| L03      | Pilih arti              | Tampil kata atau kalimat Jepang, pengguna memilih arti dalam bahasa Indonesia. | Semua tahap           |
| L04      | Pilih kata Jepang       | Kebalikan L03, dari bahasa Indonesia ke Jepang.                                | Semua tahap           |
| L05      | Pasangkan               | Menjodohkan 4 sampai 5 pasang kata dengan artinya.                             | Semua tahap           |
| L06      | Susun kalimat           | Memilih potongan kata secara berurutan hingga membentuk kalimat.               | Tahap 1 ke atas       |
| L07      | Ketik jawaban           | Pengguna mengetik romaji dan otomatis berubah menjadi kana.                    | Tahap 0 akhir ke atas |
| L08      | Tulis dengan jari       | Menelusuri huruf di layar mengikuti urutan goresan.                            | Kana dan kanji        |
| L09      | Isi partikel            | Kalimat dengan partikel kosong, pengguna memilih partikel yang tepat.          | Tahap 2 ke atas       |

Prioritas untuk MVP: L01, L02, L03, L04, L05, L06, dan L07. Jenis L08
dan L09 bisa menyusul di versi berikutnya.

## 8. Sistem Ulangan Berjarak (SRS)

Setiap item yang sudah dipelajari (kana, kosakata, kanji, dan pola
kalimat) masuk ke antrean ulangan. Jadwal ulangan mengikuti tingkat
hafalan pengguna terhadap item tersebut.

| **Level** | **Diulang lagi setelah** | **Keterangan**          |
|-----------|--------------------------|-------------------------|
| 1         | 4 jam                    | Baru dipelajari         |
| 2         | 1 hari                   |                         |
| 3         | 3 hari                   |                         |
| 4         | 7 hari                   |                         |
| 5         | 14 hari                  |                         |
| 6         | 30 hari                  | Dianggap sudah dikuasai |

- Jawaban benar menaikkan item satu level.

- Jawaban salah menurunkan item dua level, dengan batas bawah Level 1.

- Halaman beranda menampilkan jumlah item yang siap diulang hari ini.

Model ini sengaja dibuat sederhana agar mudah diimplementasikan. Jika
nanti dibutuhkan, algoritma bisa diganti dengan yang lebih canggih
seperti FSRS tanpa mengubah struktur data konten.

## 9. Motivasi dan Gamifikasi

- **XP:** 10 XP per pelajaran selesai, bonus 5 XP jika tanpa kesalahan.

- **Target harian:** pengguna memilih target santai (1 pelajaran),
  normal (2 pelajaran), atau serius (4 pelajaran).

- **Streak:** jumlah hari berturut turut mencapai target harian.

- **Lencana tahap:** diberikan setiap kali lulus ujian tahap, misalnya
  "Penakluk Hiragana".

- **Peta perjalanan:** tampilan jalur unit yang memperlihatkan posisi
  dan progres pengguna.

Gamifikasi dijaga tetap ringan. Tujuannya membangun kebiasaan, bukan
membuat pengguna cemas kehilangan streak.

## 10. Konvensi Konten

| **Aspek**         | **Aturan**                                                                                                               |
|-------------------|--------------------------------------------------------------------------------------------------------------------------|
| Bahasa pengantar  | Bahasa Indonesia yang santai tapi rapi, menyapa pengguna dengan "kamu".                                                  |
| Romaji            | Selalu tampil di Unit H1 dan H2. Bisa dibuka dengan ketukan di Unit H3 dan H4. Tidak ada sama sekali mulai Unit H5.      |
| Furigana          | Semua kanji diberi furigana. Pengguna bisa mematikannya di pengaturan setelah menyelesaikan Tahap 2.                     |
| Tingkat kesopanan | Seluruh materi produksi memakai bentuk sopan です dan ます. Bentuk biasa hanya diperkenalkan untuk dikenali di Tahap 3.  |
| Audio             | Setiap kata dan kalimat memiliki audio. Idealnya rekaman penutur asli, dengan text to speech sebagai cadangan sementara. |
| Nama dan latar    | Tokoh cerita campuran orang Indonesia dan Jepang, misalnya Rina yang bekerja di Osaka dan temannya Tanaka.               |

## 11. Kurikulum V1

Ringkasan seluruh tahap:

| **Tahap** | **Nama**        | **Unit**      | **Hasil yang dicapai**                                              | **Perkiraan durasi** |
|-----------|-----------------|---------------|---------------------------------------------------------------------|----------------------|
| 0         | Huruf dan Bunyi | H1 sampai H10 | Membaca dan menulis hiragana serta katakana                         | 3 minggu             |
| 1         | Bertahan Hidup  | 1 sampai 5    | Salam, perkenalan diri, angka, belanja, waktu                       | 3 minggu             |
| 2         | Kalimat Dasar   | 6 sampai 12   | Kata kerja bentuk ます, partikel inti, kata sifat, sekitar 50 kanji | 6 minggu             |
| 3         | Menuju N5       | 13 sampai 20  | Bentuk て, ない, たい, perbandingan, sekitar 40 kanji tambahan      | 8 minggu             |

Perkiraan durasi mengasumsikan target harian normal, yaitu dua pelajaran
per hari.

### Tahap 0: Huruf dan Bunyi

| **Unit** | **Judul**                    | **Materi**                                                         | **Catatan**                      |
|----------|------------------------------|--------------------------------------------------------------------|----------------------------------|
| H1       | Kenalan dengan Bahasa Jepang | Tiga jenis aksara, lima vokal あいうえお, baris か                 | Romaji tampil                    |
| H2       | Hiragana Bagian 2            | Baris さ, た, な                                                   | Romaji tampil                    |
| H3       | Hiragana Bagian 3            | Baris は, ま, や                                                   | Romaji bisa dibuka               |
| H4       | Hiragana Bagian 4            | Baris ら, わ, dan ん                                               | Romaji bisa dibuka               |
| H5       | Bunyi Berat                  | Dakuten dan handakuten: が, ざ, だ, ば, ぱ                         | Tanpa romaji mulai unit ini      |
| H6       | Bunyi Gabungan               | Youon: きゃ, しゅ, ちょ, dan seterusnya                            | Mulai latihan ketik (L07)        |
| H7       | Bunyi Panjang dan Jeda       | Vokal panjang, っ kecil. Kosakata pertama: がっこう, おかあさん    | Ujian hiragana                   |
| H8       | Katakana Bagian 1            | ア sampai ノ                                                       | Kosakata serapan: カメラ, ケーキ |
| H9       | Katakana Bagian 2            | ハ sampai ン, tanda panjang ー                                     | Kosakata: コーヒー, テレビ       |
| H10      | Katakana Khusus              | Bunyi asing: ティ, ファ, ウェ. Menulis nama sendiri dalam katakana | Ujian Tahap 0                    |

### Tahap 1: Bertahan Hidup

| **Unit** | **Judul**                 | **Tujuan (pengguna bisa...)**                   | **Pola dan kosakata inti**                                                     |
|----------|---------------------------|-------------------------------------------------|--------------------------------------------------------------------------------|
| 1        | Salam dan Ungkapan Harian | Menyapa, berterima kasih, dan meminta maaf      | おはようございます, こんにちは, ありがとうございます, すみません, はい, いいえ |
| 2        | Perkenalan Diri           | Menyebutkan nama, asal, dan pekerjaan           | わたしは〜です, 〜じん, 〜さん, はじめまして, よろしくおねがいします           |
| 3        | Ini Apa?                  | Menanyakan dan menyebutkan benda di sekitar     | これ, それ, あれ, 〜ですか, の (kepemilikan), benda sehari hari                |
| 4        | Angka dan Belanja         | Menyebut angka sampai 10.000 dan membeli barang | いくらですか, 〜えん, 〜をください, nama makanan dan minuman                   |
| 5        | Jam dan Hari              | Menanyakan jam dan menyebut hari                | 〜じ〜ふん, いまなんじですか, nama hari, きょう, あした                        |

Ujian Tahap 1 berbentuk simulasi belanja di minimarket: pengguna menyapa
kasir, menanyakan harga, dan menyebut jumlah barang.

### Tahap 2: Kalimat Dasar

| **Unit** | **Judul**            | **Tata bahasa**                                              | **Kanji**                     |
|----------|----------------------|--------------------------------------------------------------|-------------------------------|
| 6        | Kegiatan Sehari hari | Kata kerja bentuk ます, partikel を dan で (tempat kegiatan) | 一 二 三 四 五 六 七 八 九 十 |
| 7        | Pergi dan Datang     | に dan へ (tujuan), で (kendaraan), と (bersama), waktu + に | 日 月 火 水 木 金 土          |
| 8        | Kemarin dan Ajakan   | ました, ません, ませんでした, 〜ませんか, 〜ましょう         | 年 時 分 半 今 何             |
| 9        | Menjelaskan Benda    | Kata sifat い dan な, bentuk negatif dan lampaunya           | 大 小 高 安 新 古             |
| 10       | Ada di Mana?         | あります dan います, に (lokasi), kata posisi                | 上 下 中 前 後 右 左          |
| 11       | Suka dan Bisa        | すき, きらい, じょうず, へた, わかります dengan partikel が  | 山 川 天 気 雨                |
| 12       | Keluarga dan Teman   | Menghitung orang (ひとり, ふたり, 〜にん), penghitung 〜つ   | 父 母 子 男 女 人 友          |

Ujian Tahap 2 berbentuk cerita pendek tentang satu hari Rina,
dilanjutkan soal pemahaman dan partikel.

### Tahap 3: Menuju N5

| **Unit** | **Judul**              | **Tata bahasa**                                     | **Kanji**      |
|----------|------------------------|-----------------------------------------------------|----------------|
| 13       | Tolong, ya             | Bentuk て, 〜てください                             | 見 行 来 食 飲 |
| 14       | Sedang dan Boleh       | 〜ています, 〜てもいいですか, 〜てはいけません      | 読 書 聞 話 言 |
| 15       | Urutan Kegiatan        | 〜て、〜て, 〜てから                                | 出 入 立 休 買 |
| 16       | Bentuk Kamus dan ない  | ことができます, 〜ないでください                    | 学 校 先 生 名 |
| 17       | Aku Ingin...           | 〜たい, ほしい                                      | 東 西 南 北 国 |
| 18       | Mana yang Lebih?       | より, 〜のほうが, いちばん                          | 長 白 円 本    |
| 19       | Karena dan Tetapi      | から (alasan), が dan でも (pertentangan)           | 外 間 午 毎 週 |
| 20       | Memberi dan Pengalaman | あげます, もらいます, bentuk た, 〜たことがあります | 口 目 耳 手 足 |

Ujian Tahap 3 berformat mirip soal JLPT N5: kosakata, tata bahasa,
membaca singkat, dan menyimak. Total kanji dari Unit 6 sampai 20 adalah
87, dan bisa digenapkan menjadi 100 lewat unit tambahan di versi
berikutnya.

### Tahap 4 (rencana setelah V1)

Tahap lanjutan dengan konteks kerja: percakapan di tempat kerja,
memahami instruksi keselamatan, dan simulasi soal JFT Basic. Tahap ini
belum dikerjakan di V1.

## 12. Contoh Anatomi Satu Pelajaran

Unit 3 "Ini Apa?", Pelajaran 2 (Pola kalimat). Durasi sekitar 7 menit.

| **No** | **Jenis**             | **Isi layar**                                                                                               |
|--------|-----------------------|-------------------------------------------------------------------------------------------------------------|
| 0      | Kartu penjelasan      | これ (ini, dekat saya), それ (itu, dekat kamu), あれ (itu, jauh dari kita berdua). Contoh: これはペンです。 |
| 1      | L03 Pilih arti        | これはほんです。 → "Ini buku."                                                                              |
| 2      | L03 Pilih arti        | それはかさですか。 → "Apakah itu payung?"                                                                   |
| 3      | L04 Pilih kata Jepang | "Itu (jauh) tas." → あれはかばんです。                                                                      |
| 4      | L05 Pasangkan         | これ, それ, あれ, ほん, かさ dengan artinya                                                                 |
| 5      | L06 Susun kalimat     | "Ini pena saya." → これ / は / わたし / の / ペン / です                                                    |
| 6      | L02 Dengar            | Audio "それはなんですか", pilih teks yang sesuai                                                            |
| 7      | L06 Susun kalimat     | "Apakah itu kamus?" → それ / は / じしょ / です / か                                                        |
| 8      | L07 Ketik             | Ketik "kore" → これ                                                                                         |
| 9      | L03 Pilih arti        | あれはだれのかばんですか。 → "Itu tas siapa?"                                                               |
| 10     | Ringkasan             | XP didapat, item baru masuk antrean ulangan, soal yang salah diulang                                        |

## 13. Lingkup MVP

Agar cepat bisa dicoba, versi pertama yang dibangun cukup mencakup:

- Tahap 0 lengkap (Unit H1 sampai H10) dan Tahap 1 lengkap (Unit 1
  sampai 5).

- Tujuh jenis latihan: L01 sampai L07.

- Sistem ulangan berjarak dengan enam level.

- XP, target harian, streak, dan peta perjalanan.

- Tes penempatan sederhana untuk pengguna yang sudah hafal kana.

- Akun pengguna agar progres tersimpan dan bisa dipakai di beberapa
  perangkat.

Tahap 2 dan 3 ditambahkan setelah MVP dicoba oleh pengguna awal dan alur
belajarnya terbukti nyaman.

## 14. Ukuran Keberhasilan

| **Metrik**                        | **Target awal**                                        |
|-----------------------------------|--------------------------------------------------------|
| Pengguna menyelesaikan Tahap 0    | Minimal 50% dari pengguna yang memulai H1              |
| Kembali di hari ke 7              | Minimal 40% pengguna                                   |
| Akurasi rata rata di sesi ulangan | Di atas 80%                                            |
| Umpan balik kualitatif            | Pengguna awal merasa penjelasan grammar mudah dipahami |

## 15. Keputusan yang Masih Terbuka

1.  **Nama aplikasi final.** Manabi hanya nama kerja.

2.  **Sumber audio.** Rekam penutur asli, pakai text to speech, atau
    kombinasi keduanya.

3.  **Sumber data kosakata dan urutan goresan.** Kandidat: JMdict untuk
    kamus dan KanjiVG untuk goresan kanji, keduanya berlisensi CC BY SA
    sehingga wajib mencantumkan atribusi.

4.  **Identitas visual.** Warna, maskot atau tokoh, dan gaya ilustrasi.

5.  **Stack teknis.** Diputuskan di PRD bersama rekomendasi arsitektur
    untuk Claude Code.

Dokumen berikutnya: PRD dan mockup layar utama, disusun berdasarkan
master konsep ini.
