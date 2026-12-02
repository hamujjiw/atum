# Rancangan ujian atum (usulan, menunggu persetujuan pemilik)

Status: **usulan**, belum dikerjakan di kode. Dokumen ini menjawab permintaan pemilik (1 Desember 2026): ujian harus sulit, mencakup dengar, baca, dan tulis, dengan pengecoh yang mirip dan menjebak. Setelah disetujui, keputusan finalnya dipindah ke `docs/Keputusan_atum.md` (bagian 1 dan 2) dan dokumen ini diarsipkan.

## 1. Keadaan sekarang

Sumber: `src/screens/lesson/pawExam.ts`, `src/domain/levelExam.ts`, `src/screens/lesson/StageExamRoute.tsx`.

| Ujian | Isi sekarang | Panjang | Lulus |
| --- | --- | --- | --- |
| Ujian tahap (`stageExam`) | semua soal dengar (L02) dan soal baca (L03, tanpa bantuan) dari Paw tahap itu | seluruh bank, 56 sampai 78 soal | 80% |
| Ujian kota (`cityExam`) | per Paw satu kalimat dengar atau baca berbantuan, satu kalimat baca tanpa bantuan, per tahap satu kartu kanji | 40 sampai 45 soal | 80% |
| Ujian level N5 (`levelExamQuestions`) | dua soal per ujian tahap (satu berbantuan, satu tanpa) | 18 sampai 36 soal | 80% |

Masalahnya:

1. Hanya dua bentuk soal (L02 dengar-pilih-arti, L03 baca-pilih-arti). Tidak ada menulis, menyusun, atau rumpang partikel.
2. Soal dan pengecohnya sama persis dengan latihan, jadi pengguna bisa lulus dengan mengingat pilihan, bukan memahami.
3. Pengecoh arti diambil dari kalimat lain di bank yang sama. Biasanya berbeda jauh (topik lain), jadi cukup menangkap satu kata untuk menebak.
4. Ujian tahap memutar seluruh bank (sampai 78 soal): panjang tapi tidak lebih sulit.

## 2. Prinsip

- **Tiga keterampilan sama rata:** sepertiga dengar, sepertiga baca, sepertiga tulis atau susun.
- **Satu pengecoh = satu perubahan.** Setiap pengecoh berbeda dari jawaban benar tepat di satu unsur (pasangan minimal), jadi pengguna harus memahami unsur itu, bukan menebak dari kata kunci.
- **Hanya yang sudah diajarkan.** Kata, kanji, dan pola di soal maupun pengecoh harus sudah dikenalkan sebelum ujian itu (aturan "kenalkan dulu, baru uji", diperiksa `check:content`).
- **Tanpa bantuan.** Lihat bagian 5.
- **Soal baru, bukan salinan latihan.** Kalimat boleh berasal dari bank Paw, tapi bentuk soal dan pengecohnya dibuat khusus untuk ujian.

## 3. Komposisi dan panjang

| Ujian | Dengar | Baca | Tulis/susun | Total | Lulus |
| --- | --- | --- | --- | --- | --- |
| Ujian tahap | 5 | 5 | 5 | **15** | 80% (12) |
| Ujian kota | 10 | 10 | 10 | **30** | 80% (24) |
| Ujian level (N5 dan level berikutnya) | 13 | 13 | 14 | **40** | 75% (30) |

Bentuk soal per bagian:

- **Dengar:** L02 dengar lalu pilih arti (pengecoh pasangan minimal), dan L02 dengar lalu pilih kalimat Jepang yang didengar (pilihan tertulis tanpa suara, hanya satu yang cocok bunyinya).
- **Baca:** L03 baca lalu pilih arti, L04 arti lalu pilih kalimat Jepang, L09 rumpang partikel atau bentuk kata kerja.
- **Tulis/susun:** L06 susun kalimat dengan pengecoh ubin (partikel atau bentuk salah), L07 tulis kalimat dari arti (penilaian sama dengan latihan Paw: `gradeCoursePawWrite`).

Ujian level 75% karena lebih panjang dan mencakup semua kota di level itu; angka ini perlu keputusan pemilik.

## 4. Pengecoh pasangan minimal

Pembangun ujian memilih jenis pengecoh dari unsur yang ada di kalimat:

| Unsur | Pengecoh | Contoh (benar → pengecoh) |
| --- | --- | --- |
| Jam dan angka | ±1 di angka yang sama, bacaan mirip | ろくじ → しちじ, くじ; よじ → よんじ (tidak sah, khusus bacaan) |
| Waktu berulang | pasangan waktu | まいあさ ↔ まいばん, まいにち ↔ まいしゅう |
| Ada | benda ↔ makhluk | あります ↔ います |
| Partikel | satu partikel diganti | に ↔ で, を ↔ が, へ ↔ に, は ↔ が |
| Bentuk kata kerja | kala dan sangkal | ます ↔ ました ↔ ません ↔ ませんでした |
| Kata sifat | sangkal dan lampau | おいしいです ↔ おいしくないです ↔ おいしかったです |
| Arah dan posisi | lawan | みぎ ↔ ひだり, うえ ↔ した, まえ ↔ うしろ |
| Katakana | huruf mirip | シ ↔ ツ, ソ ↔ ン (hanya kata yang sudah diajarkan) |

Aturan: tiap soal pilihan punya minimal dua pengecoh pasangan minimal; pengecoh ketiga boleh mengubah unsur lain. Pengecoh tidak boleh juga benar (misalnya に dan へ untuk arah sama-sama sah: pasangan itu tidak dipakai untuk kata kerja gerak). Pemeriksa baru di `check:content` menolak soal ujian yang pengecohnya sama dengan jawaban, memakai butir yang belum diajarkan, atau kurang dari dua pasangan minimal.

## 5. Tanpa bantuan

- Romaji mati di semua bagian.
- Furigana mati untuk kanji yang sudah dipelajari (`learnedKanjiOf`); kanji yang belum dipelajari tidak dipakai di ujian.
- Petunjuk ketuk per kata mati (tidak ada arti saat diketuk).
- Pilihan tidak bersuara saat diketuk (sudah: `muteChoiceAudio`).
- Bagian dengar: suara boleh diputar dua kali, tanpa tombol pelan.
- Tanpa ulang soal yang salah di dalam ujian, tanpa kartu penjelasan.

## 6. Contoh enam soal Fukuoka

Kalimat diambil dari isi Paw Fukuoka yang sudah ada (berkas di `content/`).

1. **Dengar, jam (Paw 11).** Suara: まいあさろくじにおきます. Pilih arti: (a) Setiap pagi saya bangun jam enam. ✓ (b) Setiap pagi saya bangun jam tujuh. (c) Setiap malam saya bangun jam enam. (d) Setiap pagi saya tidur jam enam.
2. **Dengar, waktu berulang (Paw 11).** Suara: まいばんじゅうじにねます. Pilih kalimat yang didengar: (a) まいばんじゅうじにねます ✓ (b) まいあさじゅうじにねます (c) まいばんくじにねます (d) まいばんじゅうじにおきます.
3. **Baca, ada (Paw 8).** Arti: "Ada kulkas." Pilih kalimat Jepang: (a) れいぞうこがあります ✓ (b) れいぞうこがいます (c) れいぞうこはありません (d) れいぞうこにあります.
4. **Baca, partikel (Paw 17).** えき＿まちました ("Saya menunggu di stasiun."): (a) で ✓ (b) に (c) を (d) へ.
5. **Susun, bentuk kata kerja (Paw 17).** "Saya membeli oleh-oleh." Ubin: おみやげ, を, かいました, かいます, が. Jawaban: おみやげ を かいました.
6. **Tulis, jam dan partikel (Paw 10).** Tulis: "Saya makan jam enam." Diterima: ろくじにたべます (juga dengan kanji 六時 kalau sudah dipelajari). Jawaban ろくじでたべます dinilai salah dengan pesan partikel.

## 7. Dampak dan langkah

- Data progres tidak berubah bentuk (`units[examId]` tetap), jadi tanpa migrasi dan `CURRICULUM_VERSION` tetap. Pengguna yang sudah lulus ujian lama tetap lulus.
- Soal ujian dibangun generator (`tools/content-generator/`) jadi deterministik dan bisa diperiksa, bukan dirakit saat aplikasi berjalan seperti `pawExam.ts` sekarang. Kalimat baru untuk pilihan Jepang (soal 2 dan 3) butuh klip suara hanya untuk yang diputar; pilihan tertulis tanpa suara.
- Tes lompat Paw dan tes tiket memakai komposisi tahap yang sama (15 soal) kecuali pemilik memutuskan lain.
- Urutan kerja setelah disetujui: (1) pembangun soal ujian dan pemeriksa pengecoh, (2) ujian tahap, (3) ujian kota, (4) ujian level, masing-masing PR kecil.

## 8. Yang perlu diputuskan pemilik

1. Panjang dan batas lulus di bagian 3 (terutama 75% untuk ujian level).
2. Apakah tombol pelan benar-benar dimatikan di bagian dengar ujian.
3. Apakah tes lompat dan tes tiket ikut komposisi baru.
