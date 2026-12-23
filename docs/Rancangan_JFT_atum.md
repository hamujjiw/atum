# Rancangan JFT-Basic di atum

Ditulis 23 Desember 2026. Bagian 1 berisi fakta dari sumber resmi, bagian 2 pemetaan ke materi atum, bagian 3 contoh soal gratis yang sudah dibuat, dan bagian 4 rancangan simulasi lengkap yang belum dibuat.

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
| Soal lama | Tidak diterbitkan. Yang ada hanya contoh resmi, satu soal per jenis | [1], [5] |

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

### Belum pasti

Situs jpf.go.jp tidak bisa dibuka langsung saat riset ini, jadi isinya dibaca lewat mesin pencari. Tiga hal di bawah wajib dicocokkan dengan contoh soal resmi sebelum simulasi lengkap dibuat:

- Banyaknya pilihan per soal. atum memakai empat.
- Ada atau tidaknya furigana. atum tidak memakainya, sama dengan mode ujian lain.
- Pembagian soal per jenis di dalam satu bagian. Yang resmi hanya jumlah per bagian.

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
- Dibuat `tools/content-generator/jft.py` ke `content/contoh-jft.json`. Generator menolak kanji di luar Paw 1 sampai 96, kata kunci yang belum diajarkan, pilihan yang panjangnya timpang, dan rekaman yang bukan kana.
- Pertanyaan soal mendengar dan membaca memakai bahasa pengguna, seperti tombol bahasa di tes aslinya. Pilihannya bahasa Jepang.
- Rekaman diputar lewat tombol, paling banyak dua kali (`JFT_PLAYS`). Suaranya Azure, paket 158.
- Lihat soal di layar hasil berisi penjelasan singkat dan isi rekaman.
- Rutenya `/ujian/contoh-jft`, dari kartu JFT-Basic di segmen Ujian.
- Semua layarnya muat tanpa gulir di 360 x 640 dan 375 x 660 dalam dua bahasa (`tests/e2e/contoh-jft.spec.ts`).

## 4. Simulasi lengkap (Pass, belum dibuat)

Belum tampil dan belum disebut di aplikasi sampai siap dijual. Target sebelum April 2027.

- 48 soal, 12 per bagian, satu penghitung waktu 60 menit untuk seluruh tes. Mode ujian sekarang berwaktu per bagian, jadi perlu waktu bersama.
- Pembagian sementara, pilihan atum: huruf dan kosakata 3+3+3+3, percakapan 7+5, mendengar 4+4+4, membaca 6+6.
- Tiga set bergiliran, 144 soal, supaya percobaan kedua tidak mengulang soal yang sama.
- Hasil per bagian dalam persen dan saran Paw yang perlu diulang. Tidak menampilkan angka 10 sampai 250 atau tingkat A1 dan A2, karena cara hitung resminya tidak dibuka dan angka atum bisa disangka hasil resmi.
- Syarat mulai: tiga hal di "Belum pasti" sudah dicocokkan, dan soal set pertama diperiksa penutur asli.

## Sumber

1. Tentang JFT-Basic: <https://www.jpf.go.jp/jft-basic/about/index.html>, versi Indonesia <https://www.jpf.go.jp/jft-basic/id/about/index.html>
2. Penjelasan isi tes (PDF): <https://www.jpf.go.jp/jft-basic/e/about/pdf/describing_en.pdf>, <https://www.jpf.go.jp/jft-basic/about/pdf/describing_ja_en.pdf>
3. Pemberitahuan resmi: <https://www.jpf.go.jp/jft-basic/e/notice/>
4. Pemberitahuan versi Indonesia: <https://www.jpf.go.jp/jft-basic/id/notice/>
5. Tanya jawab resmi: <https://www.jpf.go.jp/jft-basic/e/faq/index.html>, <https://www.jpf.go.jp/jft-basic/id/faq/index.html>
6. Laporan pengembangan tes, 2021: <https://www.jpf.go.jp/jft-basic/report/pdf/kiyou17_kumano.pdf>
7. Imigrasi Jepang tentang 育成就労: <https://www.moj.go.jp/isa/content/001451331.pdf>
8. Kementerian Kesehatan, Tenaga Kerja, dan Kesejahteraan Jepang: <https://www.mhlw.go.jp/content/11800000/001758853.pdf>
