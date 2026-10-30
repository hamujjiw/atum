# 07. Kanji: suara, jenis soal baru, furigana pintar, lepas BETA

Kerjakan setelah tugas 06, dan setelah pemilik proyek memutuskan soal Azure (tugas 02), karena suara kanji bergantung pada mesin suaranya.

## K3. Suara kanji

- Kanji tunggal sekarang bisu (`isSilent` di `src/domain/voice.ts`) karena mesin suara salah menebak bacaan.
- Bacakan lewat kata contoh (`example` di butir kanji), atau dengan bacaan yang ditentukan lewat SSML kalau memakai Azure.
- Perbarui `scripts/voice/texts.mjs` dan buat klip lewat pipeline yang dipilih.

## K4. Jenis soal baru

- Pilih bacaan kanji di dalam kalimat (kata berkanji disorot, pilihan bacaan dalam kana).
- Susun kata dari kanji (ubin kanji membentuk kata, misalnya 学 + 校).
- Pasangkan kanji dengan bacaannya.
- Tambahkan ke `kanjiSession.ts`, dengan pengecoh dari kanji yang mirip bentuk atau bacaannya.

## K5. Furigana pintar

- Furigana kanji disembunyikan untuk kanji yang sudah dikuasai (level SRS tertentu, misalnya 4 ke atas), mirip romaji yang hilang setelah huruf dikuasai (`src/domain/ruby.ts`, `useFurigana`).
- Pengaturan furigana ditambah pilihan "Otomatis" (bawaan), dengan Selalu dan Sembunyikan tetap ada.
- Soal yang menguji cara baca tetap tanpa furigana.

## K6. Lepas BETA

- Hapus stempel dan catatan BETA di `KanjiBoard` dan teks terkait di `src/strings/`.
- Perbarui `CLAUDE.md` bagian kanji.

## Kriteria selesai

Semua pemeriksaan lolos, tes e2e kanji diperbarui, dan pemilik proyek mencoba sesi kanji di HP sebelum BETA dilepas.
