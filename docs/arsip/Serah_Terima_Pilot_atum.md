# Serah Terima Pilot

Untuk sesi pilot baru (Opus) yang mengatur sesi-sesi pengerjaan atum. Diperbarui 20 November 2026 oleh pilot sebelumnya.

## Peran pilot

- Pemilik proyek menyerahkan keputusan desain dan konten ke pilot; pemilik boleh membatalkan kapan saja. **Izin produksi tetap dari pemilik**: deploy ke atumu.vercel.app dan migrasi database Supabase (proyek `izppmdbtoqopmocrkvfv`).
- Pilot tidak menulis kode besar sendiri. Pilot membuat sesi lewat `mcp__claude-code-remote__create_session` (repo `https://github.com/hamujjiw/atum`, revisi `claude/new-session-2823kr`), model `claude-sonnet-5-5` untuk kode dan `claude-opus-5-5` untuk desain, naskah, dan perencanaan. Sesi anak melapor dengan `send_message` ke `session_id: "@parent"`.
- **Aturan pemilik (15 November 2026): Opus paling banyak SATU sesi dalam satu waktu; Sonnet paling banyak dua** (dan hanya kalau areanya jelas terpisah). Kuota mingguan sedang di tahap peringatan: hemat.
- **Pekerjaan BERHENTI setelah rombak Fukuoka (R2) selesai**, menunggu arahan berikutnya dari pemilik. Jangan memulai langkah baru tanpa arahan.
- **Pilot tidak boleh commit sendiri** (ditolak pengklasifikasi izin); semua perubahan lewat sesi anak.
- **Pelajaran:** perbaikan tampilan harus dibuktikan dengan pemeriksaan otomatis menyeluruh DAN tangkapan layar setiap jenis soal (termasuk keadaan sudah dijawab dan lembar umpan balik) yang dilihat satu per satu; jangan pernah mengandalkan contoh.
- Setiap prompt sesi anak memuat: baca CLAUDE.md dan dokumen terkait; jalankan tes sekali di foreground tanpa loop polling (Playwright: `PW_CHROMIUM=/opt/pw-browsers/chromium`, `-c tests/playwright.config.ts`, `--trace off`); commit, push ke branch sesi, gabung ke `claude/new-session-2823kr` kalau fast-forward (rebase kalau tidak, **tanpa force push ke branch default**); jangan menyertakan nama model di commit; laporkan singkat ke `@parent`; hemat konteks.
- Kalau sesi anak berhenti tanpa laporan (batas 5 jam atau kontainer mati), cek `get_session` dan branch-nya, lalu kirim pesan lanjutan. Arsipkan sesi yang selesai (`archive_session`). Sesi yang konteksnya sudah sangat besar (di atas sekitar 500 ribu token) lebih murah ditutup dan diganti sesi baru dengan prompt yang ringkas.
- Masukan pemilik berupa tangkapan layar diteruskan ke sesi yang sedang mengerjakan area itu dengan deskripsi visual yang rinci (sesi anak tidak melihat gambar). Untuk desain, minta bukti per frame dan perbesaran, dan pemeriksaan otomatis bila bisa (contoh: `tools/costume-check`).
- Pemilik menulis dalam bahasa Indonesia santai; balas dengan bahasa Indonesia yang ringkas.

## Branch dan deploy

- Branch default: `claude/new-session-2823kr` (tidak ada `main`).
- Deploy: proyek Vercel `atum` (tim `hamujjiws-projects`), manual per commit lewat konektor Vercel (`create_deployment` dengan `gitSource` github `hamujjiw/atum`, ref branch default, sha commit, target `production`). Deploy terakhir: `55bf1e2` (20 November 2026, deployment `dpl_2sD5YvRjTvcHJG1Ujf1yWxPM571j`; berisi koban, huruf di awal, panah, furigana, dan hotfix pengenalan, lihat `docs/Rilis_atum.md`). Sebelumnya `d0bd5e8` (Fukuoka baru, `dpl_2DKpUJNjzLhaMahXMBa9urWGHsMA`). Deploy sebelumnya `e3e40d4` (14 November 2026).

## Keadaan terbaru (20 November 2026)

**PROYEK DIJEDA atas keputusan pemilik.** Tidak ada sesi yang sedang berjalan. Fukuoka baru dan ekonomi koban sudah dirilis (`55bf1e2`, lihat `docs/Rilis_atum.md`). Rilis koban hanya melewati gerbang minimum atas perintah pemilik; sapuan tata letak belum diulang.

**Tersimpan, belum dikerjakan:**

- **Hiroshima baru** di branch `claude/hiroshima-baru` (`5200b63`). Sisa: migrasi v11 di aplikasi, pos tes penempatan Hiroshima baru, suara, dan e2e. Arsip `claude/r7-hiroshima` tidak dipakai.

**Sisa polesan:**

- tip peta;
- gelembung ucap `.bubble`;
- sapuan ruby di layar lain;
- sapuan tata letak ulang sesudah koban (`reading-fit`, `layout-scale`, `furigana-*`, `peta-cando`, `desktop-center`, `bank-gap`).

**Pelajaran:**

- Tes ditulis dari aturan pemilik, bukan dari perilaku kode yang ada.
- Uji akun baru dan akun dengan progres lama.
- Cek merge-base cabang sesi sebelum menilai tes gagal: `claude/koban` sempat tertinggal 33 commit dari cabang default sehingga dua tes cloud tampak gagal di basis.

Isi bagian di bawah adalah keadaan 15 November.

## Keadaan sekarang (per 15 November 2026)

**Disetujui pemilik:** `docs/Pedoman_Kurikulum_atum.md` (G1 sampai G43, acuan tertinggi; romaji dan furigana hanya Nyala/Mati, tanpa penyusutan otomatis), restrukturisasi Fukuoka (`docs/Restrukturisasi_Kurikulum_atum.md`), `docs/Ekonomi_Koban_atum.md` (koban dipisah dari XP, batas 15 per hari plus pencapaian), streak terhitung kalau belajar di hari itu (sudah diterapkan, `baf01f4`), bahasa bawaan Inggris (`bc6d5fa`), `docs/Pedoman_Tata_Letak_Soal_atum.md` (di branch `claude/bacaan-per-huruf`, Keputusan bagian 9).

**Selesai di branch default:** R0, R1, H1 (pemeriksa Pedoman, `pedoman.py`, strict per kota), R2 (Fukuoka baru 16 unit, `f-u1` sampai `f-u16`, `9aa5400`; audit G16/G19/G20/G21 = 0). **PENTING:** aplikasi di branch default belum bisa membuka Fukuoka baru sampai R4 (`FIRST_UNIT` dan migrasi masih `k1-u*`). Jangan deploy sebelum R4 dan seluruh e2e lulus.

**Keputusan pilot atas laporan R2:** lencana Tahap 19 jadi penunjuk-jalan (Penunjuk Jalan / Wayfinder), pemetaan lencana lama `jago-katakana` dikerjakan di R4; Unit 16 boleh membawa ungkapan kecil (おひさしぶりです, またこんど, おすすめ, おかいけい, かど, むこう); ちかい/とおい tetap di Hiroshima; pengecualian ritme obrolan dan cerita Fukuoka dicabut di R3.

**Sedang berjalan (Sonnet):** Q2 menerapkan pedoman tata letak soal di branch `claude/bacaan-per-huruf` (romaji per huruf, っ menyatu "ssha"/"cchi", tanda baca tidak di baris romaji, skala `--jp-*` baru, judul 20 px, tabel kucing pembicara 5 tingkat, kucing di lembar umpan balik dikecilkan, ubin bank kata 16 px tanpa kapital bocor dan duduk di garis jawaban). **Jangan digabung sebelum pemilik memeriksa artifact "Hasil tata letak soal".**

**Berikutnya (urut, menunggu arahan pemilik):** R3 naskah obrolan dan cerita Fukuoka (Opus), R4 migrasi dan `FIRST_UNIT` (Sonnet), R5 peta, R6 penyusun sesi, H2 sampai H5, K1 sampai K3 koban, R7 dan R8 kota lain, R10 kemajuan, lalu Kobe: B14 (pasang naskah Kobe yang SUDAH disetujui; syarat pemilik: tulisan surat rapi tepat di garis kertas, dibuktikan dengan pengukuran otomatis), B15 aset Kobe (Opus), B16 suara dan e2e, admin dibuka penuh (semua pelajaran, kota, kostum tanpa memotong koban), lalu deploy dengan izin pemilik.

| Area | Status | Dokumen |
| --- | --- | --- |
| Tegami (surat) | Selesai, T1 sampai T11 | `docs/PRD_Tegami_atum.md` |
| Kostum set dan Toko | Selesai, A1 sampai A5 | `docs/PRD_Kostum_Set_atum.md` |
| Tata letak dan tipografi | Selesai, L1 sampai L3; penyempurnaan soal di Q2 (belum digabung) | `docs/PRD_Tata_Letak_atum.md`, `docs/Pedoman_Tata_Letak_Soal_atum.md` |
| Perbaikan bug B1, B2, B3 | Selesai | `docs/Perbaikan_*.md` |
| Restrukturisasi kurikulum | R0, R1, H1, R2 selesai; **dihentikan sementara atas permintaan pemilik** | `docs/Restrukturisasi_Kurikulum_atum.md`, `docs/arsip/Rencana_Eksekusi_atum.md` |
| **Kobe, Kata, dan Kanji** | **Sedang berjalan.** B0 sampai B4 selesai (B2: tab Kata Okayama 71, commit `347b18d`; B3: kerangka Kobe, `kota4/b0.py`; B4: Tahap 1 Kobe di `kota4/b1.py`, k4-u1 dan k4-u2 dengan 18 dan 16 kata, 7 dan 7 kanji, ujian tahap 22, cek frekuensi wordfreq; B5: Tahap 2 Kobe di `kota4/b2.py`, k4-u3 dan k4-u4 dengan 14 dan 15 kata, 7 dan 7 kanji, ujian tahap 23; semua usulan pengganti kata disetujui; B6: Tahap 3 Kobe di `kota4/b3.py`, k4-u5 dan k4-u6 dengan 16 dan 18 kata, 7 dan 7 kanji, ujian tahap 24; B7: Tahap 4 Kobe di `kota4/b4.py`, k4-u7 dan k4-u8 dengan 14 dan 18 kata, 7 dan 7 kanji, ujian tahap 25, papan 港; B8: Tahap 5 Kobe di `kota4/b5.py`, k4-u9 dan k4-u10 dengan 16 dan 16 kata, 7 dan 7 kanji, ujian tahap 26; B9: Tahap 6 Kobe di `kota4/b6.py`, k4-u11 dan k4-u12 dengan 16 dan 14 kata, 7 dan 7 kanji, ujian tahap 27, papan 非常口 dan 危険, bentuk kausatif-pasif di `core.py`; B10: Tahap 7 Kobe di `kota4/b7.py`, k4-u13 dan k4-u14 dengan 15 dan 18 kata, 7 dan 7 kanji, ujian tahap 28, tanpa papan baru, 実 menggantikan 有, プリン dan ふく menggantikan ようかん dan ふうりん; B11: Tahap 8 Kobe di `kota4/b8.py`, k4-u15 dan k4-u16 dengan 15 dan 15 kata, 8 dan 8 kanji (階 lewat 三階 dan 何階, 神戸 lewat nama kota), ujian tahap 29, papan 神戸, preset demo Mulai Kobe). Semua 16 unit Kobe terisi: 254 kata dan 114 kanji. B12a dan B12b selesai (naskah 8 obrolan di `kota4/chats4.py` dan 8 cerita di `tegami/cerita_kobe.py`, `check_cerita.py` 0 masalah, ringkasan di `docs/Naskah_Cerita_Kobe_atum.md`), **menunggu persetujuan pemilik**. B13 selesai (naskah 8 surat Kobe di `LETTERS_KOBE`, `tegami/naskah.py`, pengirim Atum, Miko, Ace, Mochi bergiliran lalu bersama, tinggal di Hiroshima dan Okayama; `check_naskah.py` 0 masalah dan lolos generator surat di salinan `content/`; naskah di `docs/Naskah_Surat_atum.md` bagian Kobe), **menunggu persetujuan pemilik**. **Berikutnya B14** (pasang obrolan, cerita, dan surat Kobe setelah disetujui), lalu B15 dan B16 | `docs/Kurikulum_Kota4_atum.md`, `docs/arsip/Rencana_Eksekusi_atum.md` bagian Kobe |
| **Portal JLPT** | Perencanaan J0 selesai (`docs/arsip/Gambaran_Portal_JLPT_atum.md`, roadmap PDF); keputusan D1 sampai D12 **belum dijawab pemilik** | `docs/arsip/PRD_Portal_JLPT_atum.md` |

## Catatan

1. **Progres dan SRS per kota (B3, sudah diperiksa):** `srs.items` dan `srs.words` berkunci id butir, `lessons` dan `units` berkunci id pelajaran dan unit; kota hanya muncul sebagai pengelompokan (`cityOfStage`, `wordSession`, `journey`) dan sebagai id tiket `tiket-<kota>` di `progress.units`. Tidak ada kolom kota di data progres, jadi Portal JLPT bisa memakai ulang tanpa perombakan. Tahap Kobe 22 sampai 29 sementara tanpa unit dan tanpa ujian; B4 sampai B11 mengisinya. Kartu Kobe memakai kartu Okayama dan belum punya `SKYLINES.kobe` sampai B15. `format:check` sudah gagal di 7 berkas lama sebelum B3 (coatArt, closet, kanaSession, practice, ticket, contentLocale, flows.spec); belum dirapikan.
2. **Cek frekuensi kosakata Kobe** sudah dilakukan di B4 dengan `wordfreq` (BCCWJ tetap diblokir). Hasil dan usulan pengganti untuk Tahap 2 sampai 8 ada di Kurikulum Kota 4 bagian 4. wordfreq dipasang di venv sementara (`python3 -m venv`, `pip install wordfreq`), bukan di sistem. Ritme obrolan dan cerita di `check:content` sementara melewati Kobe; B14 mengaktifkannya lagi. `format:check` lulus setelah `npm ci` (kegagalan 7 berkas lama terjadi karena node_modules belum terpasang sehingga Prettier global versi lain yang dipakai).
3. Playwright di kontainer kadang butuh tautan simbolik ke `chromium_headless_shell` dan dijalankan lewat `npm run test:e2e` (catatan B2).
4. Naskah obrolan, cerita, dan surat Kobe (B12 sampai B13) butuh persetujuan pemilik sebelum dipasang (B14). Naskah B12 tidak menyebut asal kota teman yang menengok; surat B13 memakai Hiroshima (Atum, Ace) dan Okayama (Miko, Mochi), menunggu persetujuan. B14 memindahkan `LETTERS_KOBE` ke `LETTERS` di `naskah.py`.
5. Deploy dan migrasi Supabase apa pun butuh izin pemilik. Deploy terakhir `d0bd5e8` (20 November 2026); Fukuoka baru sudah dirilis.
6. Prompt untuk sesi anak: Opus maksimal satu sesi, Sonnet maksimal dua pada satu waktu. Untuk perubahan tampilan, minta pemeriksaan otomatis menyeluruh dan tangkapan layar tiap jenis soal (termasuk keadaan terjawab dan lembar umpan balik).

## Hal kecil yang tertunda

- Label "Baru" di Toko butuh tanggal tambah di katalog (dicatat di Rencana).
- Getar (haptic) di soal menulis huruf: B3 memperbaiki bunyi; getar belum dikonfirmasi di HP.
- `tools/promo-video/Promo.tsx` masih memakai prop kostum lama (di luar typecheck).
