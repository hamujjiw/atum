# Perbaikan Konten: お待ち Tertulis お町

Status: **selesai** (P2, commit `eb9493c` dan paket suara `7d829c0`). Ditemukan 12 November 2026 saat menulis naskah surat; diagnosis awal salah dan dibetulkan saat dikerjakan.

## Gejala

Di Okayama Tahap 7 dan 8, ungkapan sopan "silakan tunggu" dan "saya menunggu" tertulis dengan kanji kota:

- 「こちらでお**町**ください。」 (seharusnya おまちください atau お待ちください)
- 「駅でお**町**しています。」 (seharusnya おまちしています)

Berkas yang kena: `content/units/k2-u14.json`, `content/units/k2-u15.json`, `content/chats.json`, `content/exams/tahap-16-ujian.json`, dan `content/glossary.json` (sekitar 30 kemunculan, termasuk ubin susun kalimat `お町ください`).

## Penyebab

Bukan `segment()`. `おまちください` dan `おまちしています` sudah terdaftar sebagai satu kata: `o_form` di `tools/content-generator/kota2/k7.py` mendaftarkannya sebagai potongan milik kata kerja `vocab:machimasu`.

Kesalahannya ada di `o_form`. Fungsi itu mengecek `if sj in KANJI_FORMS` dengan `sj` pangkal ます (`まち`) untuk memakai bentuk kanji kata kerjanya. Padahal `KANJI_FORMS` berisi bentuk kanji untuk semua kata dan kuncinya hanya tulisan kana, jadi `まち` juga mengenai kata benda `まち` (kota, `kanji_form('machi', '町')` di `mnn1/t3.py`). `o_form` lalu menulis `お町ください` dan `お町しています` ke `KANJI_FORMS`, dan `render_text` menimpa teks soal dengan itu.

## Perbaikan

1. Di `o_form`, pakai bentuk kanji dari `KANJI_FORMS[sj]` hanya kalau milik kata kerja itu sendiri: `DICT.get(surface, {}).get('item') == vid`. Kata kerja yang pangkalnya sudah berkanji di spesifikasi (お書きください, お読みになりましたか) tidak lewat jalur ini, dan yang bentuk kanjinya milik kata kerja itu (お使いください, お持ちしましょうか) tetap berlaku. Tidak perlu entri `word(...)` baru, dan bentuknya tetap kana karena kanji 待 tidak diajarkan. `core.py`, `segment`, dan `word` tidak berubah.
2. Tambahkan pemeriksaan di `scripts/check-content.mjs`: teks Jepang di `content/` (selain `i18n/`) yang memuat `お町` ditolak, dengan pesan berisi berkas dan id soal atau obrolan terdekat. Pemeriksaan ini sengaja sempit dan murah; tujuannya mencegah kesalahan yang sama muncul lagi.
3. Bangun ulang konten (`python3 tools/content-generator/build.py`, `npm run format`, `npm run check:content`).
4. Teks Jepangnya berubah, jadi jalankan `npm run voice` untuk paket suara Okayama. Klip lama tetap benar bunyinya (suaranya dari `audioText` kana), jadi kalau kunci Azure tidak tersedia, langkah ini boleh ditunda dan dicatat.

## Cara memeriksa

- `grep -r "お町" content` tidak menemukan apa pun.
- Di `k2-u14`, soal susun kalimat untuk こちらでおまちください punya ubin `おまちください` utuh.
- Entri `KANJI_FORMS` dari `o_form` tinggal bentuk milik kata kerja sendiri (お使いください, お持ちしましょうか); お書きください, お読みになりましたか, dan お持ちしましょうか tetap ada di `glossary.json`.
- `npm run check:content` lulus.
