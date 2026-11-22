# Perbaikan bacaan per huruf

Langkah 14 November 2026. Pemilik melaporkan empat masalah dari HP sekitar 370 px, mode terang, dan
mengingatkan bahwa audit sebelumnya (B2, B3) berbasis contoh sehingga masalah yang sama lolos lagi. Kali ini
setiap perbaikan dibuktikan dengan pemeriksaan otomatis yang menyapu seluruh konten.

## Masalah dan akar penyebab

| | Masalah | Akar penyebab |
| --- | --- | --- |
| A | いらっしゃいませ di ubin pasangkan dan おはようございます di kartu bergambar keluar dari kartu | Romaji satu `<ruby>` per kata utuh (B2). Ruby tidak bisa patah di dalamnya, jadi kata panjang beserta romajinya (irasshaimase) lebih lebar dari kartu dan meluber. Tidak ada aturan ukuran yang menyesuaikan, dan audit B2 hanya memeriksa contoh di galeri. |
| B | Romaji bolong: 「みず です。」 tanpa romaji di samping 「いいえ、おちゃ です。」 yang beromaji | Mode Otomatis (`RomajiAid 'auto'`) menghitung romaji per teks: teks yang semua hurufnya sudah level 2 di SRS tampil tanpa romaji, jadi satu soal bisa campur. Mode Otomatis furigana sama. |
| C | Bacaan per kata, bukan per huruf | Keputusan B2 sengaja memakai romaji kata utuh. Pemilik ingin pengguna tahu setiap huruf. |
| D | Soal situasi membingungkan, 「。」 jatuh sendirian di baris baru | Narasi dan ucapan dicampur di satu gelembung tanpa pertanyaan. Tanda baca dirender sebagai potongan sendiri di luar ruby kata, jadi baris bisa patah tepat sebelum 「。」. |

## Perbaikan

- **Pengaturan**: Romaji dan Furigana masing-masing Nyala atau Mati (`Switch`), bawaan Nyala. `'auto'` dan
  `true` lama dibaca Nyala lewat `aidOn`, tanpa migrasi. `RomajiNotice`: Siap! mematikan Romaji.
- **Bacaan per huruf**: `readingLetters` di `src/domain/readingLetters.ts` memecah teks jadi kata (untuk arti
  ketuk) dan tiap kata jadi satuan huruf beserta bacaannya. Aturannya di Keputusan bagian 1, "Bantuan romaji".
  `tokenize` tidak lagi memotong kata tepat sebelum kana kecil atau ー (にゃ dulu terpotong jadi に・ゃ).
- **Tampilan**: `HintText` dan `ReadingWord` merender satu `<ruby>` per huruf. Kata dan tanda baca sesudahnya
  satu kelompok yang tidak patah di tengah, sedangkan kata yang lebih lebar dari kotak patah di batas huruf.
  Di kartu (`fit`), ukuran turun dalam skala `--jp-*` sampai `--jp-sm` (`useFitText`). Tab Ulangan, contoh
  di tabel kana, dan papan di lembar kanji kini juga berbacaan.
- **Soal situasi**: narasi di atas gelembung, ucapan di gelembung, lalu "Kamu jawab apa?".

## Bukti

**Teks konten** (`scripts/reading-sweep.mjs`, bagian dari `npm run check:content`): semua string Jepang di
`content/` (unit, ujian, penempatan, obrolan, cerita, papan, kana, glosarium, butir kata, surat), kecuali data
bacaan (`audioText`, `kana`, `on`, `kun`, `accept`, `romaji`).

| | Teks | Huruf kana dan kanji | Tanpa bacaan |
| --- | --- | --- | --- |
| Sebelum perbaikan tokenizer | 47.773 | 327.254 | 10 (ゃ, ゅ, ょ terpotong dari huruf sebelumnya; ー sebagai huruf) |
| Sesudah | 47.773 | 327.244 | 0 |

Di kode lama, setiap teks di soal yang semua hurufnya sudah dikuasai juga bolong di mode Otomatis; mode itu
kini tidak ada, jadi lubang jenis itu hilang seluruhnya, bukan per contoh.

**Tampilan** (`tests/e2e/reading-fit.spec.ts`): halaman `/_bacaan` (hanya `npm run dev`) merender setiap soal
L01 sampai L06, L09, dan L10 dari unit, ujian, dan penempatan (10.431 soal), pilihan obrolan, dan jawaban lembar
umpan balik di komponen aslinya. Setiap kartu yang berisi teks Jepang diperiksa: isi tidak lebih lebar dari
kotak (`scrollWidth`), kartu tidak keluar dari kolom, dan setiap kata dan setiap `rt` di dalam kartunya.

| Ukuran | Romaji | Teks diperiksa | Keluar kotak, kode lama | Keluar kotak, sesudah |
| --- | --- | --- | --- | --- |
| 360 x 640 | Nyala | 58.641 | 1.274 | 0 |
| 375 x 660 | Nyala | 58.641 | 1.250 | 0 |
| 360 x 640 | Mati | 58.641 | | 0 |
| 375 x 660 | Mati | 58.641 | | 0 |

Angka kode lama diukur dengan tes yang sama di worktree commit `f9c48d6` (satu kartu bisa menyumbang sampai tiga
temuan: isi, kata, dan kolom). Contoh: 「今日はひまだから、カフェに行きませんか」 di ujian tahap 10, romaji
ikimasenka keluar dari kartu.

## Tangkapan layar

`docs/arsip/img/bacaan-per-huruf/`: `pasangkan`, `bergambar`, `bank-kata`, `situasi`, dan `umpan-balik`, masing-masing
`-light` dan `-dark`, 375 x 660.
