# Serah Terima Pilot

Untuk sesi pilot baru (Opus) yang mengatur sesi-sesi pengerjaan atum. Ditulis 14 November 2026 oleh pilot sebelumnya.

## Peran pilot

- Pemilik proyek menyerahkan keputusan desain dan konten ke pilot; pemilik boleh membatalkan kapan saja. **Izin produksi tetap dari pemilik**: deploy ke atumu.vercel.app dan migrasi database Supabase (proyek `izppmdbtoqopmocrkvfv`).
- Pilot tidak menulis kode besar sendiri. Pilot membuat sesi lewat `mcp__claude-code-remote__create_session` (repo `https://github.com/hamujjiw/atum`, revisi `claude/new-session-2823kr`), model `claude-sonnet-5-5` untuk kode dan `claude-opus-5-5` untuk desain, naskah, dan perencanaan. Sesi anak melapor dengan `send_message` ke `session_id: "@parent"`.
- **Satu sesi pada satu waktu** (pemilik tidak suka banyak sesi paralel karena boros). Dua sesi boleh jalan bersamaan hanya kalau areanya jelas terpisah. Kuota mingguan sedang di tahap peringatan: hemat.
- Setiap prompt sesi anak memuat: baca CLAUDE.md dan dokumen terkait; jalankan tes sekali di foreground tanpa loop polling (Playwright: `PW_CHROMIUM=/opt/pw-browsers/chromium`, `-c tests/playwright.config.ts`, `--trace off`); commit, push ke branch sesi, gabung ke `claude/new-session-2823kr` kalau fast-forward (rebase kalau tidak, **tanpa force push ke branch default**); jangan menyertakan nama model di commit; laporkan singkat ke `@parent`; hemat konteks.
- Kalau sesi anak berhenti tanpa laporan (batas 5 jam atau kontainer mati), cek `get_session` dan branch-nya, lalu kirim pesan lanjutan. Arsipkan sesi yang selesai (`archive_session`). Sesi yang konteksnya sudah sangat besar (di atas sekitar 500 ribu token) lebih murah ditutup dan diganti sesi baru dengan prompt yang ringkas.
- Masukan pemilik berupa tangkapan layar diteruskan ke sesi yang sedang mengerjakan area itu dengan deskripsi visual yang rinci (sesi anak tidak melihat gambar). Untuk desain, minta bukti per frame dan perbesaran, dan pemeriksaan otomatis bila bisa (contoh: `tools/costume-check`).
- Pemilik menulis dalam bahasa Indonesia santai; balas dengan bahasa Indonesia yang ringkas.

## Branch dan deploy

- Branch default: `claude/new-session-2823kr` (tidak ada `main`).
- Deploy: proyek Vercel `atum` (tim `hamujjiws-projects`), manual per commit lewat konektor Vercel (`create_deployment` dengan `gitSource` github `hamujjiw/atum`, ref branch default, sha commit, target `production`). Deploy terakhir: `e3e40d4` (14 November 2026, sesudah A5). Sejak itu sudah masuk B3 perbaikan, Kobe B0 dan B1, dan rencana JLPT, **belum dideploy** (pemilik belum memberi izin untuk itu).

## Keadaan sekarang

| Area | Status | Dokumen |
| --- | --- | --- |
| Tegami (surat) | Selesai, T1 sampai T11 | `docs/PRD_Tegami_atum.md` |
| Kostum set dan Toko | Selesai, A1 sampai A5; topi Yukata dan Bulan memakai varian A (varian B tersedia di `tools/costume-art/build.mjs` HAT_VARIANTS) | `docs/PRD_Kostum_Set_atum.md` |
| Tata letak dan tipografi | Selesai, L1 sampai L3 | `docs/PRD_Tata_Letak_atum.md` |
| Perbaikan bug B1, B2, B3 | Selesai | `docs/Perbaikan_*.md` |
| **Kobe, Kata, dan Kanji** | **Sedang berjalan.** B0 sampai B4 selesai (B2: tab Kata Okayama 71, commit `347b18d`; B3: kerangka Kobe, `kota4/b0.py`; B4: Tahap 1 Kobe di `kota4/b1.py`, k4-u1 dan k4-u2 dengan 18 dan 16 kata, 7 dan 7 kanji, ujian tahap 22, cek frekuensi wordfreq; B5: Tahap 2 Kobe di `kota4/b2.py`, k4-u3 dan k4-u4 dengan 14 dan 15 kata, 7 dan 7 kanji, ujian tahap 23; semua usulan pengganti kata disetujui; B6: Tahap 3 Kobe di `kota4/b3.py`, k4-u5 dan k4-u6 dengan 16 dan 18 kata, 7 dan 7 kanji, ujian tahap 24; B7: Tahap 4 Kobe di `kota4/b4.py`, k4-u7 dan k4-u8 dengan 14 dan 18 kata, 7 dan 7 kanji, ujian tahap 25, papan 港; B8: Tahap 5 Kobe di `kota4/b5.py`, k4-u9 dan k4-u10 dengan 16 dan 16 kata, 7 dan 7 kanji, ujian tahap 26; B9: Tahap 6 Kobe di `kota4/b6.py`, k4-u11 dan k4-u12 dengan 16 dan 14 kata, 7 dan 7 kanji, ujian tahap 27, papan 非常口 dan 危険, bentuk kausatif-pasif di `core.py`; B10: Tahap 7 Kobe di `kota4/b7.py`, k4-u13 dan k4-u14 dengan 15 dan 18 kata, 7 dan 7 kanji, ujian tahap 28, tanpa papan baru, 実 menggantikan 有, プリン dan ふく menggantikan ようかん dan ふうりん; B11: Tahap 8 Kobe di `kota4/b8.py`, k4-u15 dan k4-u16 dengan 15 dan 15 kata, 8 dan 8 kanji (階 lewat 三階 dan 何階, 神戸 lewat nama kota), ujian tahap 29, papan 神戸, preset demo Mulai Kobe). Semua 16 unit Kobe terisi: 254 kata dan 114 kanji. B12a dan B12b selesai (naskah 8 obrolan di `kota4/chats4.py` dan 8 cerita di `tegami/cerita_kobe.py`, `check_cerita.py` 0 masalah, ringkasan di `docs/Naskah_Cerita_Kobe_atum.md`), **menunggu persetujuan pemilik**. B13 selesai (naskah 8 surat Kobe di `LETTERS_KOBE`, `tegami/naskah.py`, pengirim Atum, Miko, Ace, Mochi bergiliran lalu bersama, tinggal di Hiroshima dan Okayama; `check_naskah.py` 0 masalah dan lolos generator surat di salinan `content/`; naskah di `docs/Naskah_Surat_atum.md` bagian Kobe), **menunggu persetujuan pemilik**. **Berikutnya B14** (pasang obrolan, cerita, dan surat Kobe setelah disetujui), lalu B15 dan B16 | `docs/Kurikulum_Kota4_atum.md`, `docs/Rencana_Eksekusi_atum.md` bagian Kobe |
| **Portal JLPT** | Rencana disetujui, **dikerjakan setelah Kobe selesai** | `docs/PRD_Portal_JLPT_atum.md` |

## Catatan untuk langkah Kobe berikutnya

1. **Progres dan SRS per kota (B3, sudah diperiksa):** `srs.items` dan `srs.words` berkunci id butir, `lessons` dan `units` berkunci id pelajaran dan unit; kota hanya muncul sebagai pengelompokan (`cityOfStage`, `wordSession`, `journey`) dan sebagai id tiket `tiket-<kota>` di `progress.units`. Tidak ada kolom kota di data progres, jadi Portal JLPT bisa memakai ulang tanpa perombakan. Tahap Kobe 22 sampai 29 sementara tanpa unit dan tanpa ujian; B4 sampai B11 mengisinya. Kartu Kobe memakai kartu Okayama dan belum punya `SKYLINES.kobe` sampai B15. `format:check` sudah gagal di 7 berkas lama sebelum B3 (coatArt, closet, kanaSession, practice, ticket, contentLocale, flows.spec); belum dirapikan.
2. **Cek frekuensi kosakata Kobe** sudah dilakukan di B4 dengan `wordfreq` (BCCWJ tetap diblokir). Hasil dan usulan pengganti untuk Tahap 2 sampai 8 ada di Kurikulum Kota 4 bagian 4. wordfreq dipasang di venv sementara (`python3 -m venv`, `pip install wordfreq`), bukan di sistem. Ritme obrolan dan cerita di `check:content` sementara melewati Kobe; B14 mengaktifkannya lagi. `format:check` lulus setelah `npm ci` (kegagalan 7 berkas lama terjadi karena node_modules belum terpasang sehingga Prettier global versi lain yang dipakai).
3. Playwright di kontainer kadang butuh tautan simbolik ke `chromium_headless_shell` dan dijalankan lewat `npm run test:e2e` (catatan B2).
4. Naskah obrolan, cerita, dan surat Kobe (B12 sampai B13) butuh persetujuan pemilik sebelum dipasang (B14). Naskah B12 tidak menyebut asal kota teman yang menengok; surat B13 memakai Hiroshima (Atum, Ace) dan Okayama (Miko, Mochi), menunggu persetujuan. B14 memindahkan `LETTERS_KOBE` ke `LETTERS` di `naskah.py`.
5. Deploy Kobe (setelah B16) dan migrasi Supabase apa pun butuh izin pemilik.

## Hal kecil yang tertunda

- Label "Baru" di Toko butuh tanggal tambah di katalog (dicatat di Rencana).
- Getar (haptic) di soal menulis huruf: B3 memperbaiki bunyi; getar belum dikonfirmasi di HP.
- `tools/promo-video/Promo.tsx` masih memakai prop kostum lama (di luar typecheck).
