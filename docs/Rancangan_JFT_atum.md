# Rancangan JFT-Basic di atum

Ditulis 23 Desember 2026. Bagian 1 berisi fakta dari sumber resmi, bagian 2 pemetaan ke materi atum, bagian 3 contoh soal gratis yang sudah dibuat, dan bagian 4 rancangan simulasi lengkap yang ketiga setnya sudah dibuat.

JFT-Basic (Japan Foundation Test for Basic Japanese, 国際交流基金日本語基礎テスト) bukan JLPT. Tesnya mengukur apakah seseorang bisa berkomunikasi sehari-hari dan bekerja di Jepang, jadi di atum tempatnya kartu sendiri di segmen Ujian, bukan tab level JLPT.

## 1. Fakta tesnya

### Bentuk tes

| Hal | Isi | Sumber |
| --- | --- | --- |
| Cara | Komputer di tempat tes, pilihan ganda, tanpa berbicara dan menulis karangan | [1], [2] |
| Waktu | 60 menit untuk seluruh tes, tanpa batas per bagian | [1], [2] |
| Jumlah soal | Sekitar 50, sekitar 12 per bagian. Tulisan tahun 2021 masih menyebut sekitar 60 | [1], [2], [6] |
| Pindah soal | Boleh kembali di dalam satu bagian, tidak ke bagian sebelumnya. Di bagian mendengar tidak bisa pindah untuk menjawab ulang | [2], [5] |
| Rekaman | Diputar lewat tombol, paling banyak dua kali | [2], [5] |
| Bahasa petunjuk | Inggris, dengan tombol bahasa sendiri (termasuk Indonesia) | [2], [5] |
| Soal lama | Tidak diterbitkan. Yang ada hanya contoh resmi, satu soal per jenis | [5], [9] |

### Empat bagian, sebelas jenis soal

| Bagian | Jenis soal |
| --- | --- |
| Huruf dan kosakata (文字と語彙) | Arti kata, pemakaian kata, bacaan kanji, arti dan pemakaian kanji |
| Percakapan dan ungkapan (会話と表現) | Tata bahasa, ungkapan |
| Mendengar (聴解) | Obrolan, percakapan di toko atau tempat umum, instruksi dan pengumuman |
| Membaca (読解) | Memahami isi (surat, pesan pendek), mencari informasi (papan, pengumuman) |

Sumber: [1], [2].

### Nilai

Nilai 10 sampai 250. Mulai Agustus 2026 hasilnya dibagi menurut tingkat, tanpa perubahan bentuk dan tingkat kesulitan, dan tanpa nilai minimal per bagian ([3], [4]).

| Nilai | Tingkat |
| --- | --- |
| 145 sampai 174 | A1 |
| 175 sampai 199 | A2.1 |
| 200 sampai 250 | A2.2 |

### Kenapa penting untuk pengguna

Program kerja baru 育成就労 mulai April 2027 meminta kemampuan A1 sebelum mulai bekerja (lewat tes atau kursus), lalu naik ke A2.2 selama programnya. Visa Tokutei Ginou 1 meminta A2.2, lewat JFT-Basic atau JLPT N4 ([7], [8]). Aturan visa bisa berubah, jadi aplikasi tidak menuliskannya; kalau nanti ditulis, wajib dicek ulang ke sumber resminya.

### Bentuk soal di contoh resmi

Kesebelas contoh soal resmi dibuka langsung pada 23 Desember 2026 ([9]) dan dicocokkan dengan PDF penjelasan versi Juni 2026 ([2]). Yang diambil hanya bentuknya.

| Hal | Di contoh resmi | Di atum |
| --- | --- | --- |
| Banyaknya pilihan | Tata bahasa 4, semua jenis lain 3 | Sama |
| Furigana | Tidak ada. Kata di luar kanji dasar ditulis kana, antarkata diberi spasi | Sama |
| Pilihan soal mendengar | Tiga gambar, bukan tulisan Jepang | Tiga gambar dengan keterangan pendek dalam bahasa pengguna |
| Situasi | Satu kalimat dalam bahasa petunjuk sebelum pertanyaan (siapa, di mana) | Sama |
| Panjang rekaman | 43 sampai 59 detik untuk satu contoh | Lebih pendek, 4 sampai 6 kalimat |
| Pengumuman dan bacaan | Satu rekaman atau teks bisa dipakai untuk dua pertanyaan, (1) dan (2) | Satu teks satu pertanyaan, supaya muat tanpa gulir di HP |

Pembagian soal per jenis di dalam satu bagian tidak diterbitkan. Yang resmi hanya sekitar 12 soal per bagian.

## 2. Pemetaan ke materi atum

JFT-Basic mengukur A1 dan A2. Tingkat itu paling dekat dengan N5 dan N4, jadi bahannya Paw 1 sampai 96. Tema yang diuji dan Paw yang sudah mengajarkannya:

| Tema | Paw |
| --- | --- |
| Perkenalan dan pekerjaan | 1, 2, 29, 66, 70 |
| Belanja dan memilih barang | 6, 8, 16, 61, 78 |
| Janji, ajakan, kegiatan | 15, 20, 48, 55 |
| Badan, sakit, klinik | 26, 27, 57, 80, 81 |
| Kendaraan dan terlambat | 18, 19, 31, 86, 87 |
| Sampah dan aturan lingkungan | 39, 74, 75, 85 |
| Paket, pesan, telepon | 77, 78 |
| Siaga bencana | 88, 89 |

Yang masih kurang adalah kata tempat kerja: 工場, 倉庫, 返事, メッセージ, 伝票, dan sejenisnya. Kata itu masuk paket Kosakata Kerja (Pass), bukan disisipkan ke Paw, supaya nomor dan beban Paw tidak berubah.

## 3. Contoh soal gratis (sudah dibuat)

- Sebelas soal, satu per jenis resmi, urut empat bagian. Tanpa waktu, tanpa nilai lulus, tidak mengubah progres, dan terbuka untuk semua.
- Semua soal buatan atum. Contoh resmi hanya dipakai untuk mengenali bentuknya; tidak ada kalimat, gambar, atau rekaman yang disalin.
- Dibuat `tools/content-generator/jft.py` ke `content/contoh-jft.json`. Generator menolak kanji di luar Paw 1 sampai 96, kata kunci yang belum diajarkan, jumlah pilihan yang beda dari contoh resmi, pilihan yang panjangnya timpang, dan rekaman yang bukan kana.
- Pertanyaan soal mendengar dan membaca memakai bahasa pengguna, seperti tombol bahasa di tes aslinya. Pilihannya bahasa Jepang, atau gambar untuk soal mendengar.
- Rekaman diputar lewat tombol, paling banyak dua kali (`JFT_PLAYS`). Suaranya Azure, paket 158.
- Lihat soal di layar hasil berisi penjelasan singkat dan isi rekaman.
- Rutenya `/ujian/contoh-jft`, dari kartu JFT-Basic di segmen Ujian.
- Semua layarnya muat tanpa gulir di 360 x 640 dan 375 x 660 dalam dua bahasa (`tests/e2e/contoh-jft.spec.ts`).

## 4. Simulasi lengkap (nanti Pass, tiga set sudah dibuat)

Tombol kedua di kartu JFT-Basic (`/ujian/simulasi-jft`). Selama kunci paket belum berlaku, simulasinya gratis untuk semua akun dengan catatan halus bahwa nanti masuk Atum Pass (keputusan pemilik, 23 Desember 2026). Sesudah tanggal kunci, syaratnya sama dengan materi N4 (`materialOf` di `src/domain/access.ts`).

- Tiga set (A, B, dan C) berisi 48 soal, 12 per bagian, satu penghitung waktu 60 menit untuk seluruh tes (`totalMinutes` di `ExamMode`). Jamnya tetap jalan di layar jeda, dan saat habis seluruh ujian ditutup. Bagian yang sudah selesai tidak bisa dibuka lagi, dan soal mendengar hanya maju.
- Pembagian per jenis, pilihan atum: huruf dan kosakata 3+3+3+3, percakapan 7+5, mendengar 4+4+4, membaca 6+6.
- Dibuat `tools/content-generator/jftsim.py` ke `content/simulasi-jft.json`. Pemeriksaannya sama dengan contoh gratis, ditambah jumlah soal per jenis, soal kembar, dan jawaban yang menumpuk di satu urutan.
- Hasil per bagian dalam persen dan saran Paw yang perlu diulang. Tidak menampilkan lulus, gagal, angka 10 sampai 250, atau tingkat A1 dan A2, karena cara hitung resminya tidak dibuka dan angka atum bisa disangka hasil resmi.
- Percobaan dicatat di `progress.units['jft-simulasi']` untuk menggilir set, tanpa XP, koban, atau lencana.
- Semua layarnya muat tanpa gulir di 360 x 640 dan 375 x 660 dalam dua bahasa (`tests/e2e/simulasi-jft.spec.ts`).

Yang masih kurang sebelum dijual:

- Ketiga setnya diperiksa penutur asli.

## 5. Buku JFT (16 bab PDF)

Enam belas bab, satu situasi tiap bab, supaya bahan JFT tidak menumpang di kurikulum JLPT (keputusan pemilik, 23 Desember 2026). Temanya dicocokkan dengan 381 situasi resmi JF Can-do untuk hidup di Jepang (Oktober 2023, 18 kelompok), lalu dibagi tiga: tempat kerja (bab 1 sampai 5), urusan di luar (6 sampai 12), dan sehari-hari (13 sampai 16).

- Tiap bab delapan halaman: 12 kata baru dalam empat hari, ungkapan, percakapan, latihan, dua belas soal di empat bagian JFT, kunci, dan daftar Paw yang perlu diulang. Kata baru tidak pernah sama dengan kata Paw 1 sampai 96 atau bab sebelumnya. Kata lainnya hanya dari Paw 1 sampai 96, dan semua soalnya buatan atum.
- Naskahnya di `tools/buku-jft/bab/`, diperiksa dan dirakit `tools/buku-jft/build.py`, dicetak `tools/buku-jft/render.mjs` ke `public/buku-jft/jft-NN.pdf`. Isi yang dibunyikan ditulis ke `src/domain/bukuJftManifest.json` (`--manifest`).
- Raknya di `/buku-jft`, dibuka dari kartu JFT-Basic atau pilihan JFT di halaman Buku Paw: 16 sampul berwarna dengan maskot 2.5D, dibagi tiga kartu kelompok (tempat kerja, urusan di luar, sehari-hari), dua sampul per baris (`BookCover`, pilihan pemilik 24 Desember 2026). Tamu diminta masuk saat mengetuk PDF. Mengunduh perlu akun dan PDF ditandai namanya di browser, sama dengan Buku Paw.
- Kode QR di buku membuka `/dengar/jft-NN`. Halaman itu berisi kata, ungkapan, percakapan yang bisa diputar berurutan, dan soal mendengar tanpa naskah (`#soal`).
- Bab 1 gratis. Bab 2 sampai 16 mengikuti kunci paket (`jftMaterial` di `src/domain/access.ts`), dan sampai tanggal kunci terbuka untuk semua dengan catatan halus.
- Suaranya di ember `jft` (paket 67 sampai 82).
- Isinya berbahasa Indonesia. Terjemahan Inggris hanya ada di halaman dengar.

## Sumber

1. Tentang JFT-Basic: <https://www.jpf.go.jp/jft-basic/about/index.html>, versi Indonesia <https://www.jpf.go.jp/jft-basic/id/about/index.html>
2. Penjelasan isi tes (PDF): <https://www.jpf.go.jp/jft-basic/e/about/pdf/describing_ja_en_v03.pdf>
3. Pemberitahuan resmi: <https://www.jpf.go.jp/jft-basic/e/notice/>
4. Pemberitahuan versi Indonesia: <https://www.jpf.go.jp/jft-basic/id/notice/>
5. Tanya jawab resmi: <https://www.jpf.go.jp/jft-basic/e/faq/index.html>, <https://www.jpf.go.jp/jft-basic/id/faq/index.html>
6. Laporan pengembangan tes, 2021: <https://www.jpf.go.jp/jft-basic/report/pdf/kiyou17_kumano.pdf>
7. Imigrasi Jepang tentang 育成就労: <https://www.moj.go.jp/isa/content/001451331.pdf>
8. Kementerian Kesehatan, Tenaga Kerja, dan Kesejahteraan Jepang: <https://www.mhlw.go.jp/content/11800000/001758853.pdf>
9. Contoh soal resmi: <https://www.jpf.go.jp/jft-basic/sample/q01.html> sampai `q11.html`
