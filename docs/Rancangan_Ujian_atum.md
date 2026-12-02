# Rancangan ujian atum (usulan, menunggu persetujuan pemilik)

Status: **usulan revisi 3**, belum dikerjakan di kode. Revisi ini mengikuti arahan pemilik lewat pilot (2 Desember 2026):

- **Ujian N5** menjadi simulasi kilat format ujian kemampuan bahasa Jepang tingkat dasar: tiga bagian berwaktu (kosakata dan huruf, tata bahasa dan membaca, mendengar), ±40 soal dalam ±35 menit, tanpa bantuan, berkanji N5, skor per bagian dengan batas minimum per bagian dan total, rincian kelemahan, tanpa bagian menulis. Semua soal buatan atum dari isi Paw 1 sampai 36.
- **Ujian kota dan tahap** memakai format tiga fase dengar, baca, tulis dari revisi 2 (bagian 7).

Teks antarmuka tetap mengikuti `CLAUDE.md` aturan 3: layar tidak menyebut nama ujian resmi atau menjanjikan lulus ujian; namanya tetap "Ujian N5" seperti tombol yang sudah ada (`t.jlpt.exam`), dan "simulasi format" hanya istilah di dokumen ini. Setelah disetujui, keputusan finalnya dipindah ke `docs/Keputusan_atum.md` (bagian 1 dan 2) dan dokumen ini diarsipkan.

## 1. Keadaan sekarang

| Ujian | Isi sekarang | Panjang | Lulus |
| --- | --- | --- | --- |
| Ujian tahap (`stageExam` di `pawExam.ts`) | semua soal dengar (L02) dan baca (L03) dari Paw tahap itu | seluruh bank, 56 sampai 78 soal | 80% |
| Ujian kota (`cityExam`) | per Paw satu kalimat dengar atau baca, satu kalimat baca tanpa bantuan, per tahap satu kartu kanji | 40 sampai 45 soal | 80% |
| Ujian N5 (`levelExamQuestions` di `levelExam.ts`) | dua soal per ujian tahap | 18 sampai 36 soal | 80% |

Masalahnya: hanya dua bentuk soal (dengar atau baca satu kalimat lalu pilih arti), soal dan pengecohnya sama dengan latihan, pengecoh diambil dari kalimat lain yang biasanya berbeda topik, tanpa waktu, dan satu skor saja.

## 2. Ujian N5: tiga bagian berwaktu

Bagian dikerjakan berurutan. Waktu tiap bagian berjalan sendiri; sisa waktu satu bagian tidak pindah ke bagian lain. Kalau waktu habis, bagian itu ditutup dan soal yang belum dijawab dihitung salah. Pengguna bisa pindah soal maju dan mundur di dalam bagian (kecuali bagian mendengar, yang maju sendiri mengikuti rekaman).

| Bagian | Waktu | Jenis soal (jumlah) | Soal |
| --- | --- | --- | --- |
| 1. Kosakata dan huruf | 10 menit | baca kanji (4), tulis kanji (3), kata dalam konteks (4), kalimat semakna (2) | **13** |
| 2. Tata bahasa dan membaca | 15 menit | pilih tata bahasa (5), susun kalimat ★ (3), tata bahasa dalam paragraf (3), teks pendek (2), cari informasi (1) | **14** |
| 3. Mendengar | 10 menit | pahami tugas (3), pahami poin (3), ucapan untuk situasi (3), tanggapan cepat (4) | **13** |
| **Total** | **35 menit** | | **40** |

### Tanpa bantuan (semua bagian)

Tanpa furigana, tanpa romaji, tanpa petunjuk ketuk per kata, tanpa tombol pelan, pilihan tidak bersuara, tanpa kartu penjelasan, tanpa ulang soal yang salah, tanpa umpan balik benar atau salah sampai bagian selesai. Kanji hanya kanji N5 yang sudah diajarkan Paw 1 sampai 36 (kanji pembawa Paw, misalnya 駅, 電, 車, 毎, 朝, 時, 日, 月, 曜, 木, 十, 見, 行, 食, 新, 店, 円, 水, 何, 右, 左, 上, 下, 中, 休, 今, 火); kata lain ditulis dengan kana. Rekaman mendengar diputar sekali, tanpa tombol ulang (seperti ujian sungguhan); usul alternatif ada di bagian 9.

### Skor, batas lulus, dan kelemahan

- Skor per bagian dalam persen, ditampilkan terpisah, ditambah skor total.
- **Lulus kalau total ≥ 70% dan setiap bagian ≥ 55%.** Jadi pengguna yang kuat di satu bagian tapi lemah di bagian lain belum lulus.
- **Rincian kelemahan:** per jenis soal (misalnya "Partikel: 2 dari 5", "Tanggapan cepat: 1 dari 4"), dan untuk tiap soal yang salah, Paw tempat butir itu diajarkan (dari daftar butir per Paw), dengan tombol ke Paw itu. Disimpan di progres yang sudah ada: `units['jlpt-n5'].testScore` untuk total; rincian per bagian disimpan sebagai riwayat percobaan baru di kolom jsonb yang sama (bagian 6), tanpa migrasi skema.

## 3. Contoh satu soal per jenis

Semua kata dari Paw 1 sampai 36 (Paw pengenalnya ditulis di kurung). Jawaban benar ditandai ✓.

**Bagian 1. Kosakata dan huruf**

1. **Baca kanji.** 毎朝、コーヒーを のみます。 Bacaan 毎朝: (a) まいあさ ✓ (b) まいにち (c) まいばん (d) まいあさって. (Paw 5, 11)
2. **Tulis kanji.** でんしゃで いきます。 Tulisan でんしゃ: (a) 電車 ✓ (b) 電東 (c) 雷車 (d) 電軍. 東 diajarkan di Paw 24; 雷 dan 軍 tidak diajarkan dan hanya muncul sebagai bentuk salah (usul: boleh, karena yang diuji mengenali bentuk yang benar). (Paw 14, 15)
3. **Kata dalam konteks.** としょかんで ほんを（　）。 (a) よみます ✓ (b) のみます (c) たべます (d) ききます. (Paw 6, 11, 14)
4. **Kalimat semakna.** この みせは やすいです。 Yang artinya sama: (a) この みせは たかくないです ✓ (b) この みせは あたらしいです (c) この みせは ちかくないです (d) この みせは たかいです. (Paw 7, 9, 22)

**Bagian 2. Tata bahasa dan membaca**

5. **Pilih tata bahasa.** 駅（　）ともだちを まちました。 (a) で ✓ (b) に (c) を (d) へ. (Paw 15, 17)
6. **Susun kalimat ★.** あした ＿ ＿ ★ ＿ いきます。 Kepingan: (1) ひろしま (2) しんかんせん (3) で (4) へ. Urutan benar: しんかんせん で ひろしま へ, jadi yang di ★ adalah (1) ひろしま ✓. (Paw 10, 15, 26)
7. **Tata bahasa dalam paragraf.** Paragraf pendek Miko: 「きのう 新しい 店へ 行きました。店は 駅の ちかく（ 1 ）。とても しずかな 店（ 2 ）。」 Rumpang 1: (a) です ✓ (b) でした (c) にあります (d) がいます. Rumpang 2 dan 3 dengan pilihan sejenis. (Paw 7, 9, 22; surat `surat-h4`)
8. **Teks pendek.** Memo di pintu: 「水曜日は 休みです。木曜日は 十時からです。」 Pertanyaan: *Kapan toko buka lagi?* (a) Kamis jam sepuluh ✓ (b) Rabu jam sepuluh (c) Kamis jam sembilan (d) Rabu sepanjang hari. (Paw 10, 12, 23)
9. **Cari informasi.** Jadwal kereta Hakata ke Hiroshima (empat baris: jam berangkat, jam tiba, harga dalam 円). Pertanyaan: *Kamu harus tiba sebelum jam 11 dan uangnya 9.000 円. Kereta mana?* Hanya satu baris memenuhi kedua syarat. (Paw 10, 15, 26)

**Bagian 3. Mendengar**

10. **Pahami tugas.** Percakapan di stasiun (3 giliran, suara Miko dan petugas): petugas menyebut kereta jam 9.10 penuh dan menyarankan jam 9.40. Pertanyaan tampil sebelum rekaman: *Miko naik kereta jam berapa?* Pilihan gambar jam: 9.00, 9.10, 9.40 ✓, 10.00. (Paw 10, 15)
11. **Pahami poin.** Ace bercerita akhir pekan (4 giliran): ke Miyajima hari Sabtu, hujan, jadi Minggu makan okonomiyaki di Hiroshima. Pertanyaan: *Kenapa Ace tidak pergi ke Miyajima hari Minggu?* (a) Sudah pergi hari Sabtu ✓ (b) Hujan hari Minggu (c) Tidak ada kereta (d) Tidak suka laut. (Paw 19, 26, 27)
12. **Ucapan untuk situasi.** Gambar: kamu di kasir, ingin membayar. Tiga ucapan diputar: (a) いくらですか ✓ (b) いただきます (c) おだいじに. (Paw 5, 20)
13. **Tanggapan cepat.** Rekaman: 「どうしましたか。」 Tiga tanggapan diputar: (a) のどが いたいです ✓ (b) はい、そうです (c) どういたしまして. (Paw 20)

## 4. Cara membangun soal

- **Generator, bukan saat aplikasi berjalan.** Modul baru `tools/content-generator/n5exam.py` menulis `content/exams/jlpt-n5.json` (beberapa set setara untuk percobaan ulang, misalnya 3 set). Deterministik seperti generator lain; `pawExam.ts` dan `levelExam.ts` hanya memuat hasilnya.
- **Bahan hanya dari Paw 1 sampai 36:** daftar kata, kanji pembawa, dan pola per Paw diambil dari spesifikasi Paw yang sudah ada. Pemeriksa menolak soal yang memakai butir atau kanji di luar daftar itu (sama dengan aturan "kenalkan dulu, baru uji" di `check:content`).
- **Pengecoh pasangan minimal otomatis:** baca kanji (bacaan kata lain yang berbagi huruf atau suara mirip, misalnya まいあさ/まいにち/まいばん), tulis kanji (bentuk kanji mirip), partikel (に/で, を/が, へ/に, は/が), bentuk kata (ます/ました/ません/ませんでした, い/な), jam, hari, tempat, harga. Pengecoh yang juga benar tidak dipakai.
- **Naskah tulisan tangan:** teks pendek, cari informasi, dan percakapan mendengar ditulis di spesifikasi ujian (misalnya `tools/content-generator/n5exam_naskah.py`) dari kalimat yang sudah ada di Paw, surat, dan obrolan, lalu diperiksa mesin terhadap daftar butir.
- **Pemeriksa baru di `check:content`:** jumlah soal per jenis dan per bagian, tiap soal punya satu jawaban benar dan minimal dua pengecoh pasangan minimal, tidak ada butir yang belum diajarkan, tidak ada furigana atau romaji di data soal, dan semua rekaman mendengar punya klip.

## 5. Perkiraan karakter Azure

Yang direkam hanya bagian mendengar (teks soal bagian 1 dan 2 tidak diputar karena tanpa bantuan). Per set: pahami tugas 3 × ±90 karakter, pahami poin 3 × ±120, ucapan untuk situasi 3 × 3 pilihan × ±12, tanggapan cepat 4 × (±12 rekaman + 3 × ±12 pilihan), ditambah petunjuk soal yang diucapkan. **Sekitar 1.000 karakter per set, ±3.000 untuk 3 set**, termasuk suara kucing per pembicara. Jauh di bawah batas 300.000 per batch.

## 6. Layar baru

- **Pembuka ujian:** tiga bagian dengan waktu dan jumlah soalnya, aturan tanpa bantuan, batas lulus, tombol Mulai. Tanpa gulir di 375 × 660.
- **Pemutar ujian berwaktu:** bilah waktu bagian di atas (angka menit dan detik; berubah warna di menit terakhir, dengan teks, bukan hanya warna), nomor soal dan peta soal kecil untuk pindah maju dan mundur (bagian 1 dan 2). Bagian 3 memutar rekaman lalu maju sendiri. Memakai komponen soal yang ada (L03, L04, L09, L06 untuk ★) ditambah dua tampilan baru: teks pendek atau jadwal di atas pertanyaan, dan soal dengar dengan pilihan bergambar atau pilihan yang diputar.
- **Jeda antarbagian:** skor bagian belum ditampilkan, hanya "Bagian 2 dari 3" dan tombol lanjut.
- **Hasil:** skor per bagian dan total dengan tanda lulus per bagian (warna, ikon, dan teks), rincian kelemahan per jenis soal, dan daftar soal yang salah dengan Paw tempat butirnya diajarkan dan tombol ke Paw itu.
- **Riwayat:** percobaan sebelumnya (tanggal, skor per bagian) di lembar yang sama, dari `progress.units['jlpt-n5']` (tanpa migrasi; percobaan disimpan sebagai daftar di objek unit itu).

## 7. Ujian kota dan tahap (format revisi 2)

Tiga fase berurutan, semuanya tanpa bantuan dan memakai kanji yang sudah diajarkan sampai titik ujian itu:

1. **Dengar:** percakapan atau cerita 2 sampai 4 giliran dengan situasi kota, lalu pertanyaan pemahaman (siapa, kapan, di mana, kenapa, apa yang akan dilakukan), pilihan pasangan minimal dari isi percakapan.
2. **Baca:** partikel, bentuk kata, kata dalam kalimat berkanji, dan satu teks pendek dengan pertanyaan.
3. **Tulis:** susun kalimat dengan ubin pengecoh (L06) dan ketik terjemahan Indonesia ke Jepang (L07, penilaian `gradeCoursePawWrite`).

| Ujian | Dengar | Baca | Tulis | Total | Lulus |
| --- | --- | --- | --- | --- | --- |
| Ujian kota | 8 | 9 | 7 | 24 | setiap fase ≥ 60% dan total ≥ 75% |
| Ujian tahap | 4 | 5 | 3 | 12 | total ≥ 75% |

Contoh dan aturan pengecoh revisi 2 tetap berlaku (percakapan klinik Paw 20, rutinitas Paw 10 dan 11, partikel Paw 17, surat `surat-h4`, susun Paw 17, ketik Paw 10 dan 11). Soal dibangun generator yang sama (bagian 4).

## 8. Dampak dan urutan kerja

- Tanpa perubahan skema dan tanpa menaikkan `CURRICULUM_VERSION`; pengguna yang sudah lulus ujian lama tetap lulus.
- Urutan setelah disetujui, masing-masing PR kecil: (1) generator dan pemeriksa soal ujian, (2) pemutar ujian berwaktu dan layar hasil per bagian, (3) ujian N5, (4) ujian tahap tiga fase, (5) ujian kota tiga fase, (6) rekaman suara mendengar.

## 9. Yang perlu diputuskan pemilik

1. Batas lulus N5: total 70% dan setiap bagian 55% (usulan), atau angka lain.
2. Rekaman bagian mendengar diputar sekali saja (usulan, seperti ujian sungguhan) atau boleh diulang satu kali.
3. Jumlah set setara untuk percobaan ulang (usulan 3) dan jeda sebelum boleh mengulang (misalnya 24 jam, seperti tes tiket).
4. Apakah tes lompat Paw dan tes tiket ikut format tahap.
