# Perbaikan Konten: お待ち Tertulis お町

Status: **siap dieksekusi**, ditemukan 12 November 2026 saat menulis naskah surat.

## Gejala

Di Okayama Tahap 7 dan 8, ungkapan sopan "silakan tunggu" dan "saya menunggu" tertulis dengan kanji kota:

- 「こちらでお**町**ください。」 (seharusnya おまちください atau お待ちください)
- 「駅でお**町**しています。」 (seharusnya おまちしています)

Berkas yang kena: `content/units/k2-u14.json`, `content/units/k2-u15.json`, `content/chats.json`, `content/exams/tahap-16-ujian.json`, dan `content/glossary.json` (sekitar 30 kemunculan, termasuk ubin susun kalimat `お町ください`).

## Penyebab

`render_text` di `tools/content-generator/core.py` memotong teks per token (`segment()`) lalu mengganti token yang punya bentuk kanji (`KANJI_FORMS`). `kanji_form('machi', '町')` dipasang di `mnn1/t3.py`. Karena おまちください dan おまちしています tidak terdaftar sebagai satu kata, `segment()` memotongnya jadi お + まち + ください, dan まち dianggap kata "kota".

## Perbaikan

1. Daftarkan bentuk utuhnya sebagai satu token, supaya `segment()` tidak memotongnya. Di spesifikasi Okayama tempat polanya dikenalkan (`tools/content-generator/kota2/k7.py` untuk おまちください, `k8.py` untuk おまちしています/おまちしております), tambahkan entri glosarium utuh lewat `word(...)` dengan arti "silakan tunggu" / "saya menunggu (sopan)" dan terjemahan Inggrisnya, mengikuti cara entri ungkapan lain dibuat di berkas itu. Bentuknya tetap kana, karena kanji 待 tidak diajarkan.
2. Tambahkan pemeriksaan di `scripts/check-content.mjs`: teks Jepang yang memuat `お町` ditolak, dengan pesan yang menyebut soal atau obrolannya. Pemeriksaan ini sengaja sempit dan murah; tujuannya mencegah kesalahan yang sama muncul lagi.
3. Bangun ulang konten (`python3 tools/content-generator/build.py`, `npm run format`, `npm run check:content`).
4. Teks Jepangnya berubah, jadi jalankan `npm run voice` untuk paket suara Okayama. Klip lama tetap benar bunyinya (suaranya dari `audioText` kana), jadi kalau kunci Azure tidak tersedia, langkah ini boleh ditunda dan dicatat.

## Cara memeriksa

- `grep -r "お町" content` tidak menemukan apa pun.
- Di `k2-u14`, soal susun kalimat untuk こちらでおまちください punya ubin `おまちください` utuh.
- `npm run check:content` lulus.
