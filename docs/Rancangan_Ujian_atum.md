# Rancangan ujian atum (usulan, menunggu persetujuan pemilik)

Status: **usulan revisi 2**, belum dikerjakan di kode. Revisi ini mengikuti spesifikasi pemilik (2 Desember 2026): ujian N5 benar-benar sulit, tiga fase berurutan (dengar, baca, tulis), semuanya tanpa bantuan dan memakai kanji N5. Ujian kota dan tahap memakai format yang sama, lebih pendek. Setelah disetujui, keputusan finalnya dipindah ke `docs/Keputusan_atum.md` (bagian 1 dan 2) dan dokumen ini diarsipkan.

## 1. Keadaan sekarang

Sumber: `src/screens/lesson/pawExam.ts`, `src/domain/levelExam.ts`, `src/screens/lesson/StageExamRoute.tsx`.

| Ujian | Isi sekarang | Panjang | Lulus |
| --- | --- | --- | --- |
| Ujian tahap (`stageExam`) | semua soal dengar (L02) dan soal baca (L03) dari Paw tahap itu | seluruh bank, 56 sampai 78 soal | 80% |
| Ujian kota (`cityExam`) | per Paw satu kalimat dengar atau baca, satu kalimat baca tanpa bantuan, per tahap satu kartu kanji | 40 sampai 45 soal | 80% |
| Ujian level N5 (`levelExamQuestions`) | dua soal per ujian tahap | 18 sampai 36 soal | 80% |

Masalahnya: hanya dua bentuk soal (dengar atau baca satu kalimat, pilih arti), soal dan pengecohnya sama dengan latihan, pengecoh arti diambil dari kalimat lain yang biasanya berbeda topik (cukup menangkap satu kata untuk menebak), tidak ada menulis, dan ujian tahap memutar seluruh bank.

## 2. Prinsip

- **Tiga fase berurutan:** Dengar, lalu Baca, lalu Tulis. Fase berikutnya terbuka setelah fase sebelumnya selesai (bukan harus lulus), dengan layar pemisah singkat di antaranya.
- **Tanpa bantuan di semua fase:** tanpa furigana, tanpa romaji, tanpa tombol pelan, tanpa petunjuk ketuk per kata, pilihan tidak bersuara, tanpa kartu penjelasan, tanpa ulang soal yang salah.
- **Berkanji N5:** kalimat ditulis dengan kanji N5 yang sudah diajarkan sampai titik ujian itu (`learnedKanjiOf` diganti daftar kanji yang diajarkan kurikulum, bukan hafalan pengguna, supaya semua peserta mendapat soal yang sama). Kanji di luar daftar ditulis dengan kana.
- **Pilihan yang masuk akal semua:** tiap pengecoh berbeda dari jawaban benar di satu unsur (pasangan minimal: jam, hari, tempat, orang, partikel, bentuk kata), jadi pengguna harus memahami, bukan menebak dari satu kata.
- **Hanya yang sudah diajarkan:** kata, kanji, dan pola di soal maupun pengecoh sudah dikenalkan sebelum ujian (aturan "kenalkan dulu, baru uji", diperiksa `check:content`).

## 3. Fase dan komposisi

### Fase 1: Dengar

Percakapan atau cerita pendek 2 sampai 4 giliran dengan situasi kota (stasiun, toko, restoran, klinik, rumah), diputar sekali otomatis dan boleh diulang satu kali. Sesudahnya satu sampai tiga pertanyaan pemahaman: siapa, kapan, di mana, kenapa, apa yang akan dilakukan. Pertanyaan dan pilihan ditulis dalam bahasa Indonesia (yang diuji pendengaran, bukan membaca); pilihan berupa pasangan minimal dari isi percakapan (jam yang disebut dan jam lain yang juga disebut, tempat yang disebut dan tempat lain di percakapan yang sama).

### Fase 2: Baca

- **Partikel:** isi rumpang partikel (L09) di kalimat berkanji: に/で, を/が, へ/に, は/が, と/も.
- **Bentuk kata:** pilih bentuk yang pas dengan konteks: ます/ました/ません/ませんでした (keterangan waktu di kalimat menentukan), kata sifat い dan な (sangkal, lampau, sambung), bentuk て.
- **Kata dalam kalimat:** pilih kata yang pas di rumpang kalimat berkanji (pengecoh dari kelompok kata yang sama: hari, tempat, kata kerja gerak).
- **Teks pendek:** satu pengumuman, papan, atau surat pendek (3 sampai 5 kalimat) lalu dua atau tiga pertanyaan pemahaman.

### Fase 3: Tulis

- **Susun kalimat (L06)** dengan ubin pengecoh (partikel atau bentuk salah).
- **Ketik jawaban (L07)** dalam kana atau kanji yang sudah diajarkan, dari arti bahasa Indonesia (terjemah Indonesia ke Jepang). Penilaian sama dengan latihan Paw (`gradeCoursePawWrite`: daftar jawaban yang diterima, kanji atau kana).

### Jumlah soal dan batas lulus

| Ujian | Dengar | Baca | Tulis | Total | Lulus per fase | Lulus total |
| --- | --- | --- | --- | --- | --- | --- |
| Ujian level N5 | 12 (5 percakapan) | 14 (4 partikel, 4 bentuk, 3 kata, 1 teks dengan 3 pertanyaan) | 10 (4 susun, 6 ketik) | **36** | 60% | 75% |
| Ujian kota | 8 (3 percakapan) | 9 (3 partikel, 3 bentuk, 1 kata, 1 teks dengan 2 pertanyaan) | 7 (3 susun, 4 ketik) | **24** | 60% | 75% |
| Ujian tahap | 4 (2 percakapan) | 5 (2 partikel, 2 bentuk, 1 kata) | 3 (1 susun, 2 ketik) | **12** | tanpa batas per fase | 75% |

Lulus ujian berarti memenuhi batas total **dan** batas setiap fase, jadi pengguna yang hanya kuat membaca tetap belum lulus. Layar hasil menampilkan skor per fase. Ujian tahap tanpa batas per fase karena tiap fasenya terlalu pendek untuk dinilai sendiri. Angka-angka ini keputusan pemilik (bagian 7).

## 4. Pengecoh pasangan minimal

| Unsur | Pengecoh | Contoh (benar → pengecoh) |
| --- | --- | --- |
| Jam dan angka | jam lain yang disebut di percakapan, ±1 | 六時 → 七時, 九時 |
| Hari dan waktu | hari lain di percakapan, pasangan waktu | 日曜日 → 土曜日; 毎朝 ↔ 毎晩 |
| Tempat dan orang | tempat atau orang lain di percakapan | 駅 → 店; ミコ → エース |
| Ada | benda ↔ makhluk | あります ↔ います |
| Partikel | satu partikel diganti | に ↔ で, を ↔ が, へ ↔ に, は ↔ が |
| Bentuk kata kerja | kala dan sangkal | 行きます ↔ 行きました ↔ 行きません ↔ 行きませんでした |
| Kata sifat | sangkal dan lampau, い dan な | 新しいです ↔ 新しくないです ↔ 新しかったです; しずかな ↔ しずかだ |

Pengecoh yang juga benar tidak dipakai (misalnya へ dan に untuk tujuan gerak). Pemeriksa baru di `check:content` menolak soal ujian yang pengecohnya sama dengan jawaban, memakai butir atau kanji yang belum diajarkan, atau punya kurang dari dua pengecoh pasangan minimal.

## 5. Contoh soal nyata (dua per fase)

Kalimat diambil dari isi yang sudah ada: Paw Fukuoka dan Hiroshima (`content/paw-*.json`) dan surat Tegami (`content/letters.json`).

**Dengar 1 (Paw 20, klinik).** Percakapan: A「どうしましたか。」 B「のどがいたいです。」 A「おだいじに。」 Pertanyaan: *Apa yang sakit?* (a) Tenggorokan ✓ (b) Kepala (c) Gigi (d) Perut. Pertanyaan kedua: *Siapa yang sakit?* (a) Orang kedua yang menjawab ✓ (b) Orang pertama yang bertanya (c) Keduanya (d) Tidak ada yang sakit.

**Dengar 2 (Paw 10 dan 11, rutinitas).** Percakapan: A「毎朝、何時に起きますか。」 B「六時に起きます。でも、日曜日は九時です。」 Pertanyaan: *Hari Minggu dia bangun jam berapa?* (a) Jam sembilan ✓ (b) Jam enam (c) Jam tujuh (d) Jam sepuluh. Pilihan (b) disebut di percakapan, jadi yang hanya menangkap satu angka akan terjebak.

**Baca 1, partikel (Paw 17).** 駅＿友だちを待ちました。("Saya menunggu teman di stasiun.") (a) で ✓ (b) に (c) を (d) へ.

**Baca 2, teks pendek (surat Tegami `surat-h4`).** 「私はおんがくとえいがが好きです。日曜日は、うちでえいがを見ます。きのう、新しい店へ行きました。店は駅のちかくです。」 Pertanyaan: *Kapan Miko menonton film di rumah?* (a) Hari Minggu ✓ (b) Kemarin (c) Setiap hari (d) Hari Sabtu. *Di mana toko barunya?* (a) Dekat stasiun ✓ (b) Di dalam stasiun (c) Dekat rumah Miko (d) Dekat sekolah.

**Tulis 1, susun (Paw 17).** "Kemarin saya membeli oleh-oleh." Ubin: きのう, おみやげ, を, 買いました, 買います, が. Jawaban: きのう おみやげ を 買いました (pengecoh 買います salah karena きのう).

**Tulis 2, ketik (Paw 10 dan 11).** Ketik dalam bahasa Jepang: "Setiap pagi saya bangun jam enam." Diterima: 毎朝六時に起きます, まいあさろくじにおきます, dan campuran kanji/kana yang sah (dengan atau tanpa 、). Jawaban 六時で起きます salah (partikel).

## 6. Cara membuat soal

- **Generator, bukan saat aplikasi berjalan.** Soal ujian dibangun `tools/content-generator/` (modul ujian baru) ke `content/exams/`, jadi deterministik, bisa diperiksa, dan sama untuk semua pengguna. `pawExam.ts` hanya memuat hasilnya.
- **Bahan:** percakapan dan teks pendek ditulis di spesifikasi ujian per kota dari baris yang sudah ada di Paw dan surat kota itu (dirangkai, bukan kalimat baru dengan kata baru). Soal baca dan tulis memakai kalimat bank Paw yang diubah ke kanji yang sudah diajarkan.
- **Hanya butir yang sudah diajarkan:** generator memakai daftar butir dan kanji per titik ujian (sesudah Paw terakhir tahap atau kota itu) dan menolak soal yang memakai butir lain, seperti pemeriksa "kenalkan dulu, baru uji" sekarang.
- **Pengecoh otomatis + daftar manual:** pengecoh jam, hari, partikel, dan bentuk kata dibuat dari tabel bagian 4; pengecoh pemahaman (tempat, orang) ditulis di spesifikasi bersama percakapannya.
- **Suara:** percakapan diputar dengan suara kucing (satu suara per pembicara) lewat `npm run voice`; jeda antargiliran di klip. Pilihan tidak bersuara.
- **Data progres tidak berubah bentuk** (`units[examId]` tetap, skor total di `testScore`), jadi tanpa migrasi dan `CURRICULUM_VERSION` tetap. Pengguna yang sudah lulus ujian lama tetap lulus.
- **Urutan kerja setelah disetujui:** (1) pembangun dan pemeriksa ujian, (2) pemutar ujian tiga fase dan layar hasil per fase, (3) ujian tahap, (4) ujian kota, (5) ujian level N5, masing-masing PR kecil.

## 7. Yang perlu diputuskan pemilik

1. Jumlah soal dan batas lulus di bagian 3 (60% per fase, 75% total; ujian tahap tanpa batas per fase).
2. Boleh mengulang percakapan sekali di fase dengar, atau hanya sekali putar.
3. Apakah tes lompat Paw dan tes tiket memakai format tahap ini juga.
