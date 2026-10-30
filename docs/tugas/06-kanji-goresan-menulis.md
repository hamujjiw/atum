# 06. Kanji: data goresan dan latihan menulis

## Tujuan

Kanji bisa dilatih menulis seperti kana (langkah K1–K2 di roadmap).

## Yang dibuat

1. **Data goresan KanjiVG** untuk semua kanji di `items.json` (butir `kanji:X`) ke `content/strokes.json` atau berkas terpisah `content/strokes-kanji.json` kalau ukurannya besar dan perlu dimuat terpisah.
   - KanjiVG berlisensi CC BY-SA 3.0, sama seperti kana. Pastikan kredit di halaman Sumber tetap benar.
   - Buat lewat skrip atau generator yang bisa dijalankan ulang, jangan disalin tangan.
2. **`TraceExercise` (L08) untuk kanji:**
   - Penilaian lebih longgar untuk kanji bergoresan banyak: toleransi jarak dan arah yang menyesuaikan jumlah goresan dan ukuran.
   - Mode dipandu (titik awal dan garis putus-putus) untuk kanji baru, mode dari ingatan untuk latihan, petunjuk muncul setelah dua kali meleset, selalu ada tombol lewati.
3. **Sesi kanji di tab Huruf** (`src/domain/kanjiSession.ts`) memakai menulis dipandu untuk kanji baru dan dari ingatan di Latihan.

## Kriteria selesai

- `check:content` memastikan setiap kanji punya data goresan.
- Tes domain untuk penilaian goresan (goresan benar diterima, urutan salah atau arah terbalik ditolak).
- Tes e2e: sesi "Pelajari kanji" memuat soal menulis yang bisa diselesaikan atau dilewati.
- Muat di 375 x 660 dan nyaman digores di HP.
