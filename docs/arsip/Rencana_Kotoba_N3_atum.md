> **Arsip.** Dokumen ini riwayat dan tidak dipakai lagi sebagai acuan. Yang berlaku sekarang: Keputusan bagian 3 (Kotoba N3).

# Rencana Penambahan Kotoba N3 atum

Status: **keputusan pemilik final (20 Desember 2026) — Gelombang 1 (400 kata) sudah digabung, Gelombang 2 (400 kata, total 800 kata) siap review.**

Dokumen ini memetakan kekurangan kosakata JLPT N3 pada kurikulum aktif (`paw-01` sampai `paw-168`), menghitung kapasitas ruang kosong G10 di Paw N3, membandingkan jalur penambahan alternatif (Tab Kata, Ulangan/SRS, dan Latihan Soal), lalu memberi rekomendasi bertahap yang tidak merusak progres pengguna maupun batas muatan awal (`check:load`).

> **Catatan cakupan:** Tidak ada file Paw, `content/`, `CURRICULUM_VERSION`, maupun Buku Paw yang diubah pada tahap rencana ini.

---

## 1. Keadaan Kosakata Saat Ini (Hasil Audit Kode)

### 1.1 Ringkasan Paw Aktif (N5–N3, Paw 1–168)

| Tingkat | Kota | Paw | Step | Entri `words` | Key unik | Carrier kanji | Pola tata bahasa |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| N5 | Fukuoka | 24 (Paw 1–24) | 144 | 498 | 498 | — | 52 |
| N5 | Hiroshima | 24 (Paw 25–48) | 144 | 466 | 466 | — | 52 |
| **Subtotal N5** | **2 kota** | **48** | **288** | **964** | **964** | **100** | **104** |
| N4 | Okayama | 24 (Paw 49–72) | 144 | 421 | 421 | — | 48 |
| N4 | Kobe | 24 (Paw 73–96) | 144 | 282 | 282 | — | 48 |
| **Subtotal N4** | **2 kota** | **48** | **288** | **703** | **703** | **192** | **96** |
| N3 | Osaka | 24 (Paw 97–120) | 144 | 341 | 341 | 120 | 48 |
| N3 | Kyoto | 24 (Paw 121–144) | 144 | 316 | 316 | 120 | 48 |
| N3 | Nagoya | 24 (Paw 145–168) | 144 | 340 | 340 | 120 | 48 |
| **Subtotal N3** | **3 kota** | **72** | **432** | **997** | **997** | **360** | **144** |
| **Total N5–N3** | **7 kota** | **168** | **1.008** | **2.664** | **2.664** *(2.637 kana unik)* | **652** | **344** |

*(Sebagai catatan: `tools/content-generator/audit.py` saat ini masih membaca berkas `content/units/` kurikulum lama sebanyak 838 kata di 4 kota, sedangkan seluruh kurikulum N5–N3 hidup berada di `content/paw-01.json` sampai `content/paw-168.json`. Rata-rata kosakata N3 per Paw saat ini adalah 13,85 kata/Paw dengan rentang 12–16 kata dan tepat 5 carrier kanji per Paw.)*

### 1.2 Kesenjangan terhadap Standar JLPT N3

Patokan umum persiapan JLPT N3 menempatkan total kosakata kumulatif N5–N3 di kisaran **3.000–3.700 kata** (dengan komponen khusus N3 sekitar **1.500–1.800 kata** di atas N5+N4). Dengan posisi kumulatif atum saat ini di **2.664 kata (997 di N3)**:

- Kekurangan konservatif untuk standar lulus nyaman N3: **+400 sampai +600 kata**.
- Kekurangan penuh untuk cakupan kamus persiapan N3 lengkap: **+800 sampai +1.000 kata**.

### 1.3 Kategori Kosakata N3 yang Paling Banyak Bolong

Pengujian sampel terstruktur terhadap daftar kosakata N3 berfrekuensi tinggi menunjukkan pola kekurangan yang sangat jelas:

| Kategori kosakata N3 | Cakupan sampel | Contoh kata inti yang belum ada di Paw 1–168 |
| --- | :---: | --- |
| **Katakana kerja, media, dan keseharian N3** | 9 / 32 ada *(72% belum ada)* | `アイデア`, `アンケート`, `インタビュー`, `オフィス`, `キャンセル`, `グループ`, `コスト`, `コメント`, `システム`, `スケジュール`, `ストレス`, `タイミング`, `チャンス`, `トラブル`, `バランス`, `マナー`, `リサイクル` |
| **Adverbia dan penghubung wacana N3** | 12 / 27 ada *(56% belum ada)* | `しかも`, `ところが`, `したがって`, `つまり`, `めったに`, `たまたま`, `うっかり`, `さっぱり`, `ぐっすり`, `すっかり`, `ますます`, `せいぜい`, `なるべく`, `せめて`, `あらかじめ` |
| **Kata sifat い & な (evaluasi, emosi, deskripsi)** | 21 / 36 ada *(42% belum ada)* | `おそろしい`, `かしこい`, `きつい`, `けわしい`, `こいしい`, `するどい`, `ただしい`, `なつかしい`, `めずらしい`, `あきらか`, `あらた`, `いがい`, `しんちょう`, `せっきょくてき`, `てきとう` |
| **Kata kerja inti & pasangan transitif/intransitif** | 23 / 39 ada *(41% belum ada)* | `あわてる`, `おどろく`, `おぼれる`, `かかわる`, `かぎる`, `かまう`, `したがう`, `ちかづく`, `つうじる`, `はぶく`, `ふせぐ`, `みとめる`, `むかう`, `めだつ`, `ゆずる`, `ゆるす` |
| **Kata benda sosial, kerja, berita & layanan** | 51 / 63 ada *(19% belum ada)* | `きじゅん`, `きぼう`, `ぐあい`, `こうどう`, `こじん`, `しげん`, `せんたく`, `ちゅうい`, `つごう`, `ていあん`, `とうろく`, `やくわり` |

Temuan paling mencolok: **kata benda formal dan berita (kango)** sudah relatif kuat karena banyak terbawa oleh 360 carrier kanji N3, sedangkan **adverbia/konjungsi wacana**, **katakana keseharian/kerja**, **kata kerja wago inti**, dan **kata sifat deskriptif** yang sering keluar di soal bacaan (Dokkai) dan penggunaan kata (Youhou) JLPT N3 justru paling tertinggal.

---

## 2. Kapasitas Slot Kosong G10 di Paw N3 (Paw 97–168)

Sesuai Pedoman Kurikulum **G10** (diperiksa otomatis oleh `scripts/check-content.mjs`):

- Sesi **tanpa pola baru**: maksimal **3 kata baru** per sesi.
- Sesi **dengan 1 pola baru**: maksimal **2 kata baru** per sesi.

Audit seluruh **942 sesi** di 72 Paw N3 (Osaka, Kyoto, Nagoya) memisahkan step pengajaran dan step latihan:

| Jenis step di Paw N3 | Jumlah step | Jumlah sesi | Kata saat ini | Kapasitas G10 | Slot kosong G10 | Layak diisi kata baru? |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| `one` (pengajaran bagian 1) | 72 | 219 | 495 | 585 | **90** *(di 60 sesi)* | Ya, secara teknis masih dalam batas G10 |
| `two` (pengajaran bagian 2) | 72 | 219 | 502 | 585 | **83** *(di 55 sesi)* | Ya, secara teknis masih dalam batas G10 |
| **Subtotal step pengajaran** | **144** | **438** | **997** | **1.170** | **173** *(di 115 sesi)* | **Maksimal realistis di Paw N3: +173 kata** |
| `three` (latihan terpadu) | 72 | 216 | 0 | 648 | 648 | Tidak disarankan (step latihan, bukan kenalan kata baru) |
| `four` (cerita & percakapan) | 72 | 144 | 0 | 432 | 432 | Tidak disarankan (mengganggu alur baca cerita) |
| `palm` (uji telapak Paw) | 72 | 72 | 0 | 216 | 216 | Tidak (evaluasi akhir Paw) |
| `review` (ulangan Paw) | 72 | 72 | 0 | 216 | 216 | Tidak (pengulangan) |

Rincian per kota untuk seluruh sesi N3 (942 sesi):

- **Osaka (Paw 97–120):** 341 kata saat ini, 48 sesi berpola penuh (2/2), 66 sesi tanpa pola penuh (3/3), 30 sesi pengajaran masih memiliki sisa 1–2 slot.
- **Kyoto (Paw 121–144):** 316 kata saat ini, 48 sesi berpola penuh (2/2), 52 sesi tanpa pola penuh (3/3), 43 sesi pengajaran masih memiliki sisa 1–2 slot.
- **Nagoya (Paw 145–168):** 340 kata saat ini, 48 sesi berpola penuh (2/2), 61 sesi tanpa pola penuh (3/3), 34 sesi pengajaran masih memiliki sisa 1–2 slot.

### Kesimpulan dari Angka G10

1. Menambah kata baru di dalam Paw N3 **hanya menyediakan paling banyak +173 slot** yang sehat secara pedagogi (step `one` dan `two`). Itu hanya menutup sekitar **17%–43%** dari kekurangan +400 sampai +1.000 kata.
2. Mengubah Paw N3 hidup juga membawa biaya lanjutan yang cukup besar:
   - Memengaruhi isi Paw pelajar yang sudah berjalan di Osaka, Kyoto, dan Nagoya.
   - Wajib memperbarui soal bukti, kalimat contoh, dan seluruh rekaman suara Azure yang terkait.
   - Wajib membangun dan merender ulang 72 berkas PDF Buku Paw N3 (`paw-97.pdf`–`paw-168.pdf`).

Karena itu, **mengedit Paw N3 saja tidak cukup** untuk membawa kosakata N3 atum ke standar penuh JLPT N3.

---

## 3. Perbandingan Jalur Penambahan

| Jalur | Kapasitas kata | Dampak ke Paw hidup & `CURRICULUM_VERSION` | Dampak ke `check:load` | Kebutuhan suara & PDF | Cocok untuk |
| --- | --- | --- | --- | --- | --- |
| **A. Paket Kotoba Tambahan N3 di Tab Kata (`WordBoard`) + SRS Ulangan** | **+450 sampai +600 kata** (bisa bertahap hingga +800) | **Nol** (tidak menyentuh Paw 1–168) | **0 byte** bila dimuat malas (`import()`) | 1–2 ember suara baru (dimuat malas); **tidak perlu** render ulang Buku Paw | Penutupan gap utama secara cepat, terstruktur per tema, dan langsung masuk SRS |
| **B. Perluasan Latihan Soal N3 (`latsol-n3.json`) & Simulasi N3** | Menguji **+450 sampai +600 kata** dalam konteks ujian | **Nol** | **0 byte** (`latsol-n3` sudah lazy) | Audio hanya untuk soal dengar baru; tanpa Buku Paw | Memastikan kata baru teruji di format soal JLPT N3 (baca kanji, konteks, sinonim, pemakaian) |
| **C. Mengisi slot kosong G10 di Paw N3 (`step one` & `two`)** | Maks **+173 kata** | Menyentuh 72 Paw aktif (tetap tanpa mengubah nomor Paw) | Minim (tetap di dalam chunk Paw) | Perlu suara baru + render ulang 72 PDF Buku Paw N3 | Opsional tahap akhir untuk kata super-frekuen yang ingin masuk dialog Paw |
| **D. Menambah Paw baru di N3 (di atas 72 Paw)** | Bebas | **Tinggi** (mengubah penomoran Paw N2 169–264 dan peta kota) | Sedang | Sangat besar (Paw, suara, peta, Buku Paw) | **Tidak disarankan** (melanggar stabilitas penomoran Paw & kota) |

---

## 4. Rekomendasi Konkret (Bertahap)

Disarankan menjalankan **Tahap 1 dan Tahap 2 terlebih dahulu**, sedangkan **Tahap 3 bersifat opsional** setelah melihat hasil pemakaian pelajar.

### Tahap 1 (Prioritas Utama): Paket Kotoba N3 Tambahan di Tab Kata + SRS Ulangan

Arsitektur Tab Kata (`src/screens/words/WordBoard.tsx`, `src/domain/wordSession.ts`) sudah memiliki mesin sesi belajar mandiri (`planWordSession`, 3 kata baru per sesi, soal arti, pencocokan, dan kata mirip) serta penyimpanan SRS per kata (`srs.words`) yang langsung terhubung ke Tab Ulangan.

- **Target tahap pertama:** **500 kata N3 inti** (membawa kumulatif N5–N3 dari 2.664 menjadi **~3.164 kata**), dibagi dalam **10 paket tematik (50 kata per paket)** yang terbuka otomatis saat pelajar mencapai N3 (atau dapat dibuka manual bagi pelajar yang sedang menyiapkan JLPT N3):
  1. Penghubung & Adverbia Wacana I–II (100 kata)
  2. Katakana Kerja, Teknologi & Keseharian (90 kata)
  3. Kata Kerja Inti & Pasangan Transitif/Intransitif I–II (120 kata)
  4. Kata Sifat い & な Evaluatif dan Emosional (90 kata)
  5. Masyarakat, Kerja, Berita & Layanan Publik (100 kata)
- **Skema data terpisah dan dimuat malas:** `content/kotoba-n3-extra.json` (plus kamus EN terpisah bila aktif), sehingga `check:load` layar pertama tetap **0 byte tambahan**.
- **Aturan kualitas tetap mengikuti Pedoman atum:**
  - Pemeriksaan duplikasi lintas seluruh 2.664 kata Paw 1–168 (G3, tanpa mengulang arti yang sudah diajarkan).
  - Setiap kata membawa `wordClass`, bacaan kana penuh, penulisan kanji baku (tanpa melampaui kanji N3 kecuali dengan furigana), arti ID & EN, serta 1 kalimat contoh pendek untuk konteks.
  - Rekaman suara Azure disimpan di ember suara malas terpisah (`voice-extra-n3`), diuji lewat `scripts/voice/check-played.mjs`.
- **Integrasi Ulangan:** Setiap kata yang selesai dipelajari di paket Kotoba N3 otomatis masuk antrean SRS Tab Ulangan seperti kata Paw lainnya, tanpa mengubah struktur `CURRICULUM_VERSION` maupun progres Paw lama.

### Tahap 2 (Pendamping): Tambah Variasi Soal Kosakata di Latihan Soal N3

Saat ini `content/latsol-n3.json` memiliki **691 soal kosakata**, **87 soal tata bahasa**, **96 soal membaca**, dan **96 soal mendengar** (plus 3 set di `simulasi-n3.json`).

- Tambahkan **+180 sampai +240 soal kosakata N3 baru** di `content/latsol-n3.json` yang secara khusus melatih 500 kata tambahan dari Tahap 1 dalam 4 format ujian N3: baca kanji (`漢字読み`), isi rumpang konteks (`文脈規定`), padanan makna (`言い換え類義`), dan penggunaan kalimat (`用法`).
- Tambahkan filter atau indikator ringan agar pelajar yang mengerjakan Paket Kotoba N3 bisa langsung menguji penguasaannya di Latihan Soal N3.

### Tahap 3 (Opsional — Memerlukan Persetujuan Khusus Pemilik): Pengisian Selektif Slot G10 Paw N3

Bila setelah Tahap 1–2 pemilik tetap ingin sebagian kata N3 yang paling krusial muncul di dalam dialog Paw Osaka/Kyoto/Nagoya:

- Isi secara selektif **80–120 kata paling berfrekuensi tinggi** (terutama adverbia dan kata kerja dasar) pada 115 sesi `step one` dan `two` yang masih memiliki slot kosong G10, tanpa menyentuh `step three`–`review`, tanpa mengubah nomor Paw, dan tanpa menaikkan `CURRICULUM_VERSION`.
- Dijadwalkan dalam satu gelombang bersih bersama generasi audio Azure baru dan render ulang 72 PDF Buku Paw N3.

---

## 5. Keputusan Final Pemilik & Status Gelombang

Keputusan pemilik (20 Desember 2026):

1. **Tahap 1 dan Tahap 2 dijalankan:** paket kosakata tematik di Tab Kata + SRS (masuk Ulangan seperti kata lain, dimuat malas) serta tambahan soal kosakata N3 di `content/latsol-n3.json`.
2. **Tahap 3 (mengisi slot Paw) dibatalkan:** `content/paw-01.json` sampai `paw-264.json`, penomoran Paw, `CURRICULUM_VERSION`, skema progres, dan Buku Paw tidak diubah sedikit pun.
3. **Gerbang akses tunggal:** terbuka saat pengguna mencapai N3 (kota Osaka, Paw 97) melalui satu fungsi murni `canAccessKotobaN3` di `src/domain/kotobaN3Gate.ts` agar siap disambung ke hak akses berbayar.
4. **Target 800 kata dalam 2 gelombang x 400 kata:**

| Gelombang | Branch | Cakupan | Jumlah kata | Status |
| --- | --- | --- | ---: | --- |
| **Gelombang 1** | `feat/kotoba-n3-gelombang-1` | 14 tema: penghubung wacana (30), keterangan waktu (30), keterangan cara (30), katakana kerja (30), katakana harian (30), katakana media (30), kata kerja gerak (28), kata kerja pikiran (28), kata kerja keseharian (26), pasangan transitif/intransitif 1 (24), pasangan transitif/intransitif 2 (24), kata sifat い perasaan (30), kata sifat い sifat & keadaan (30), kata sifat な sikap & keadaan (30); plus soal kosakata Latsol N3 terkurasi dan klip suara Azure penuh (`kotoba-n3`) | **400** | **Sudah digabung (PR #423)** |
| **Gelombang 2** | `feat/kotoba-n3-gelombang-2` | 14 tema: masyarakat & berita (30), kerja/kantor/bisnis (30), layanan & prosedur (30), kehidupan/rumah/kesehatan (30), hubungan & komunikasi (28), belajar/ilmu/informasi (28), alam/tempat/transportasi (28), waktu/urutan/ukuran (28), konsep/tujuan/keadaan (28), kata kerja sosial & layanan (30), kata kerja proses & perubahan (28), kata sifat N3 lanjutan (28), keterangan & ungkapan N3 (26), katakana teknologi & gaya hidup (28); plus perapian terjemahan & kanji G45 gelombang 1, soal Latsol N3 terkurasi, dan klip suara Azure penuh | **400** *(total 800)* | **Selesai (siap review & merge pemilik)** |
