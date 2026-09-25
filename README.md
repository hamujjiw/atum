# atum

Aplikasi web belajar bahasa Jepang dari nol untuk penutur bahasa Indonesia. Belajar kata dan kalimat sehari-hari dengan pelajaran singkat ala Duolingo, belajar huruf di tab Kana, dan mengulang dengan ulangan berjarak. Ditemani kucing yang ikut tumbuh.

Status: **Fase 1, mockup interaktif tanpa backend**. Semua data pengguna disimpan di penyimpanan lokal browser. Lihat `docs/` untuk PRD dan konsep kurikulum (ditulis saat produk masih bernama Manabi).

## Isi

- **Belajar:** Tahap 1 "Bertahan Hidup", Unit 1 sampai 5 (salam, perkenalan, benda, angka dan belanja, jam dan hari). Setiap unit punya 4 pelajaran × 3 sesi, ulangan unit, lalu Ujian Tahap 1. Tahap 2 dan 3 masih "Segera hadir".
- **Kana:** hiragana dan katakana (dasar, dakuten, bunyi gabungan) dengan sesi "Pelajari huruf" dan "Latihan".
- **Ulangan:** ulangan berjarak enam level untuk huruf, kata, dan pola.
- **Tes penempatan:** huruf dulu. Kalau hiragana lulus, lanjut ke tes kosakata dasar.

## Menjalankan

```sh
npm install
npm run dev
```

Mode demo aktif di server pengembangan. Di build produksi, buka dengan `?demo=1` untuk memilih preset pengguna (baru, tamu, pelajar aktif, siap ujian, dan lainnya).

## Perintah

```sh
npm run build           # typecheck + build produksi ke dist/
npm run lint
npm run format:check
npm run check:content   # validasi konten: struktur soal dan aturan "kenalkan dulu, baru uji"
npm run test:e2e        # tes Playwright (menjalankan server pengembangan sendiri)
npm run build:artifact  # satu berkas pratinjau di dist-artifact/atum.html
```

Tes e2e membutuhkan browser Playwright. Di mesin baru jalankan `npx playwright install chromium` sekali.

## Deploy

Build berupa situs statis di `dist/`. `vercel.json` sudah berisi pengaturan Vite dan penulisan ulang semua rute ke `index.html`, supaya rute seperti `/belajar` bisa dibuka langsung. Untuk hosting statis lain, arahkan semua rute ke `index.html`.
