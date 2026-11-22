# Prompt untuk Sonnet

Langkah kode yang sudah lengkap direncanakan. Tempel satu prompt ke **satu sesi Sonnet baru**; jangan lanjut ke langkah berikutnya di sesi yang sama. Urutan dan ketergantungan ada di `docs/arsip/Rencana_Eksekusi_atum.md`. Pekerjaan desain dan penulisan ada di `docs/arsip/Prompt_Opus_atum.md`.

Setiap prompt sudah berisi pembuka yang sama (aturan kerja, tes, commit, dan izin untuk tindakan produksi), jadi bisa ditempel apa adanya.

## Menjalankan beberapa langkah dalam satu sesi

Langkah yang berurutan di satu jalur boleh dikerjakan dalam satu sesi dengan prompt ini (ganti daftar langkahnya):

```
Baca CLAUDE.md dan docs/arsip/Prompt_Sonnet_atum.md. Kerjakan langkah <T1, T2> berurutan dalam sesi ini, masing-masing persis seperti prompt langkahnya di dokumen itu (termasuk pembuka, tes, commit, dan push ke branch default). Untuk sesi ini aturan "tunggu persetujuan setelah setiap langkah" di CLAUDE.md tidak berlaku: setelah satu langkah di-commit dan di-push, langsung lanjut ke langkah berikutnya. Berhenti hanya kalau perlu izin untuk tindakan produksi, kalau dokumen bertentangan dengan kode, atau kalau tes gagal dan penyebabnya di luar langkah itu. Di akhir, beri satu ringkasan untuk semua langkah.
```

Gabungan yang disarankan (dua jalur boleh jalan bersamaan di dua sesi):

| Sesi | Jalur Kostum | Jalur Tegami |
| --- | --- | --- |
| 1 | K4 | T1, T2 |
| 2 | (menunggu desain O1) | T3, T4 |
| 3 | K6 per batch | T5, T6 |
| 4 | | T7 |
| 5 | | T8, T10 |
| 6 | | T9 (setelah O2) |
| 7 | | T11, lalu D |

## V0. Cache suara diisi dari paket (wajib sebelum npm run voice mana pun)

`npm run voice` hanya melewati klip yang ada di `node_modules/.cache/atum-voice`, dan cache itu tidak ikut git. Di sesi baru, tanpa langkah ini semua 8.000-an klip direkam ulang ke Azure. Kerjakan V0 sebelum P2 (bagian suaranya) dan T10.

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: jangan menjalankan npm run voice sampai butir 3.
1. Tambahkan langkah "isi cache dari paket" di awal scripts/voice/synth.mjs (fungsi baru di scripts/voice/pack.mjs): untuk setiap entri di scripts/voice/texts.json, kalau berkas cache ${clipHash(entry)}.mp3 belum ada dan entry.key ada di src/assets/voice/index.json (clips[key] = [paket, offset, panjang]), salin potongan byte itu dari voice-<paket>.bin ke cache. Paket berisi MP3 yang sama persis dengan berkas cache (lihat writePacks). Cetak berapa klip diambil dari paket dan berapa yang benar-benar perlu dibuat.
2. Tambahkan pengaman: kalau klip yang perlu dibuat lebih dari 300, berhenti dengan pesan yang menyebut jumlahnya, kecuali dijalankan dengan VOICE_ALLOW_MANY=1.
3. Jalankan npm run voice. Yang dibuat seharusnya hanya kalimat yang berubah. Pastikan git diff hanya menyentuh paket yang memuat kalimat itu dan index.json.
4. Perbarui docs/Keputusan_atum.md bagian Rekaman suara (cache diisi dari paket, pengaman 300 klip).
Tes: tidak perlu e2e. Di ringkasan sebutkan berapa klip dibuat dan berapa karakter dikirim ke Azure.
```

## P1. Perbaikan suara partikel

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: seluruh docs/arsip/Perbaikan_Suara_Partikel_atum.md.
Berkas: src/domain/voice.ts, src/services/local/audioService.ts, src/components/exercises/ChoiceExercise.tsx, tests/e2e/domain.spec.ts, CLAUDE.md (satu kalimat di docs/Keputusan_atum.md bagian Suara juga perlu disesuaikan; cari "satu suku kata").
Tes: tests/e2e/domain.spec.ts.
```

## P2. Perbaikan お町

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: seluruh docs/arsip/Perbaikan_Konten_atum.md.
Berkas: tools/content-generator/core.py (render_text, segment, word), tools/content-generator/kota2/k7.py, tools/content-generator/kota2/k8.py, scripts/check-content.mjs.
Setelah membangun ulang konten, pastikan grep -r "お町" content kosong. Jalankan npm run voice hanya kalau V0 sudah selesai (kalau belum, lewati dan tulis di ringkasan); kunci Azure sudah ada di environment.
Tes: tidak perlu e2e.
```

## K1. Kucing tanpa tumbuh

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 1 (isi lengkapnya di Bagian 5).
Berkas utama: src/domain/catGrowth.ts, src/domain/mascot.ts, src/components/ui/catRigs.ts, src/components/ui/Cat.tsx, src/components/ui/CatRig.tsx, src/screens/lesson/CatGrew.tsx, src/screens/lesson/FingerDone.tsx, src/screens/lesson/Summary.tsx, src/hooks/useStats.ts, src/services/local/progressService.ts, src/screens/profile/Profile.tsx, src/demo/presets.ts, src/strings/id.ts, src/strings/en.ts.
Cari semua pemakai dengan: grep -rln "catGrowth\|catStageOf\|CatGrew\|stage=\"" src
Lencana anak-kucing dihapus seluruhnya (PRD Kostum Bagian 12 nomor 6).
Untuk sementara FingerDone dan ringkasan menampilkan XP; koban baru ada di K2.
Tes: tests/e2e/screens.spec.ts dan tests/e2e/domain.spec.ts.
```

## K2. Koban dan koleksi

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 2 (isi di Bagian 6, 8, dan 10).
Berkas utama: src/domain/costume.ts (untuk migrasi dari ownedCostumes dan placementCostumes), src/services/types.ts, src/services/local/store.ts, src/services/local/progressService.ts, src/services/supabase/sync.ts, src/services/supabase/database.ts, tests/e2e/fakeSupabase.ts, supabase/migrations/ (berkas baru), src/screens/lesson/FingerDone.tsx, src/screens/lesson/Summary.tsx, src/screens/profile/Profile.tsx, src/components/app/DesktopNav.tsx.
Buat src/domain/closet.ts dan src/components/app/KobanIcon.tsx. Harga: Biasa 150, Spesial 300, Langka 600; pengembalian 150.
Katalog di closet.ts memakai daftar rancangan PRD Bagian 9.2 apa adanya; kostum baru (es-krim, kondektur, tukang-pos, syal, tuan) belum punya gambar, jadi tandai belum tersedia dan jangan tampilkan di Toko sampai asetnya ada.
Tulis berkas migrasinya. Setelah semua tes lulus, minta izin pemilik proyek di chat, lalu terapkan ke proyek Supabase atum (ref izppmdbtoqopmocrkvfv) lewat konektor Supabase (apply_migration) dan pastikan tabelnya berubah (list_tables). Migrasi wajib sudah diterapkan sebelum deploy.
Tes: tests/e2e/domain.spec.ts (saldo, beli, migrasi) dan tests/e2e/cloud.spec.ts.
```

## K3. Hapus puzzle

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 3 (daftar di Bagian 10.1).
Berkas utama: src/components/app/CostumePuzzle.tsx, src/components/app/PuzzlePop.tsx, src/components/app/puzzleShape.ts, src/screens/lesson/LessonRoute.tsx, src/screens/lesson/Summary.tsx, src/screens/home/UnitSheet.tsx, src/screens/lesson/UnitPassed.tsx, src/screens/lesson/StageSkipRoute.tsx, src/screens/placement/Placement.tsx, src/screens/placement/SkipCelebration.tsx, src/screens/dev/CatLab.tsx, src/domain/costume.ts, src/styles/tokens.css.
Pastikan migrasi K2 tidak lagi butuh fungsi yang dihapus (pindahkan logika yang dipakai migrasi ke closet.ts dulu).
Tes: tests/e2e/costume.spec.ts (sesuaikan atau tandai bagian puzzle untuk ditulis ulang di K4), tests/e2e/screens.spec.ts.
```

## K4. Lemari dan Toko

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 4 (isi di Bagian 7 dan 8 butir 5).
Berkas utama: src/screens/wardrobe/Wardrobe.tsx, src/components/app/CostumeReward.tsx, src/components/app/CatLooks.tsx (acuan panggung dan container query), src/domain/closet.ts, src/demo/presets.ts, src/strings/id.ts, src/strings/en.ts.
Gambar kostum memakai gambar lama sebagai pengganti sementara. Kostum yang belum punya gambar tidak tampil di Toko.
Tes: tulis ulang tests/e2e/costume.spec.ts (beli dengan saldo cukup, saldo kurang, pakai, lepas, migrasi pengguna lama), tests/e2e/desktop.spec.ts.
Tutup dengan memperbarui docs/Keputusan_atum.md bagian Maskot, kucing, dan kostum (hapus keping, popup keping, kostum per tahap, kucing tumbuh; tambahkan koban dan Toko) dan menerbitkan ulang artifact pratinjau.
```

## K6. Aset kostum (per batch yang sudah disetujui)

Diberikan hanya setelah satu batch desain disetujui lewat O1 di `docs/arsip/Prompt_Opus_atum.md`. Isi `<daftar id>` dan `<tautan artifact>` dari hasil O1.

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 6, hanya untuk kostum berikut yang desainnya sudah disetujui: <daftar id>. Acuan gambar: <tautan artifact desain yang disetujui>.
Berkas SVG kostum itu sudah dibuat dan disetujui di src/assets/costume/ (hasil O1); jangan menggambar ulang atau mengubah bentuknya, cukup sambungkan pipeline aset sesuai Bagian 9.3 dan ganti gambar lama. Jangan menambah kostum di luar daftar. Periksa semua suasana hati dan gerak di /gerak-kucing.
Tes: tests/e2e/costume.spec.ts, tests/e2e/domain.spec.ts (pemeriksaan aset).
```

## T1. Generator surat dan surat pertama

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 1 (isi di Bagian 6 dan 7).
Data surat: tools/content-generator/tegami/naskah.py (LETTERS). Pemeriksa naskah: tools/content-generator/tegami/check_naskah.py (jalankan dulu, harus 0 masalah).
Berkas acuan pola generator: tools/content-generator/core.py (chat, turn, said, render, segment, word), tools/content-generator/mnn1/chats.py, tools/content-generator/build.py, scripts/check-content.mjs, scripts/i18n/strings.mjs, src/services/local/contentLocale.ts.
Hanya surat-h3 yang dimasukkan di langkah ini.
Tes: npm run check:content; tidak perlu e2e.
```

## T2. Domain dan layanan surat

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 2 (isi di Bagian 5.1 dan 9).
Berkas acuan: src/domain/chat.ts, src/domain/story.ts, src/domain/srs.ts, src/domain/progressModel.ts, src/services/types.ts, src/services/local/contentService.ts, src/services/local/progressService.ts (completeChat sebagai pola completeLetter), src/hooks/.
Tes: tests/e2e/domain.spec.ts.
```

## T3. Pembaca surat

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 3 (isi di Bagian 8.3, 8.4, dan 10).
Acuan tampilan: artifact https://claude.ai/artifact/4wRL3GZXR7g1R5rX7M7XMC (baca dengan Artifact tool action read; kertas, pita kepala, garis yang menempel pada teks, jejak paw, hanko, popover arti). Tiru tampilannya, tetapi pakai komponen, token, dan pola atum, bukan HTML pratinjau.
Berkas acuan: src/components/ui/Modal.tsx, src/components/ui/useModalDialog.ts, src/components/ui/Cat.tsx (mode face), src/components/ui/pawShape.ts, komponen arti ketuk yang dipakai pelajaran (cari "HintText" dan glossary di src/components/exercises), src/app/router.tsx, src/styles/tokens.css.
Rute baru /surat/:id.
Tes: tambahkan pemeriksaan surat-h3 ke tests/e2e/screens.spec.ts (tiap lembar muat tanpa gulir di semua ukuran, jarak dasar huruf ke garis 0 sampai 3 px).
```

## T4. Amplop dan popup

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 4 (isi di Bagian 5.1, 8.1, dan 8.2).
Acuan tampilan dan gerak: artifact https://claude.ai/artifact/4wRL3GZXR7g1R5rX7M7XMC (amplop SVG dengan garis siluet saja, segel, perangko wajah, urutan animasi buka).
Berkas acuan: src/screens/home/ChatOffer.tsx, src/screens/home/chatOfferState.ts, src/screens/home/Home.tsx, bar tab di src/components/app/ (titik di tab Huruf sebagai pola titik di tab Profil), docs/Keputusan_atum.md bagian 10 (Pengecualian gerak, tambahkan amplop di sana).
Tes: tests/e2e/screens.spec.ts.
```

## T5. Soal paham, balasan, dan selesai

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 5 (isi di Bagian 6.5, 8.5, 8.6, 8.7, dan 11).
Berkas acuan: src/components/ui/ChoiceButton.tsx, src/screens/chat/ChatPlayer.tsx (giliran ketik), src/domain/chatTyping.ts (gradeClosest, toKana), src/services/local/progressService.ts.
Tes: tests/e2e/domain.spec.ts (waktu baca dan karakter per menit).
```

## T6. Surat di Profil

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 6 (isi di Bagian 8.8 dan 8.9).
Berkas acuan: src/screens/profile/Profile.tsx (kartu Lencana dan lembar bawahnya sebagai pola), src/components/ui/BottomSheet.tsx, src/screens/settings/Settings.tsx (bagian Admin), src/demo/presets.ts.
Tes: tests/e2e/screens.spec.ts.
```

## T7. Ritme ngobrol dan cerita

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 7 (isi di Bagian 5.3, termasuk perbaikan urutan obrolan dan migrasinya).
Berkas: tools/content-generator/mnn1/chats.py, tools/content-generator/mnn1/stories.py, tools/content-generator/kota2/chats2.py, tools/content-generator/core.py (chat, story), scripts/check-content.mjs, src/domain/chat.ts, src/services/local/store.ts, src/screens/home/UnitSheet.tsx.
Tes: tests/e2e/domain.spec.ts (pengguna lama dengan penghitung obrolan 5, unit tanpa naskah dilompati).
```

## T8. Konten 14 surat

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 8.
Masukkan semua surat di tools/content-generator/tegami/naskah.py ke generator. Jangan mengubah teks Jepang; kalau generator menolak suatu kalimat, berhenti dan laporkan kalimatnya.
Tes: npm run check:content.
```

## T9. Cerita Okayama (setelah O2 disetujui)

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 9. Naskah 8 cerita sudah ditulis dan disetujui di tools/content-generator/tegami/cerita_okayama.py (tampilan: docs/Naskah_Cerita_Okayama_atum.md). Jalankan dulu tools/content-generator/tegami/check_cerita.py, harus 0 masalah.
Bangun ceritanya di tools/content-generator/kota2/stories2.py dengan pola tools/content-generator/mnn1/stories.py, panggil dari build.py, lalu bangun ulang konten. Arti setiap baris diambil dari terjemahan kalimat pelajarannya (lewat said() atau kamus kalimat yang sama), bukan dari kolom terjemahan di naskah, supaya gayanya sama dengan 26 cerita lain dan kamus Inggris; narasi dan soal tetap dari naskah. Jangan mengubah teks naskah; kalau generator menolak, berhenti dan laporkan.
Tes: npm run check:content.
```

## T10. Suara surat

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 10 (isi di Bagian 12).
Berkas: scripts/voice/texts.mjs, scripts/voice/synth.mjs, scripts/voice/pack.mjs, src/domain/voice.ts.
Pastikan V0 sudah selesai (synth.mjs mengisi cache dari paket dan punya pengaman 300 klip), lalu jalankan npm run voice; AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION sudah ada di environment. Yang dibuat seharusnya hanya kalimat surat baru.
Tes: tests/e2e/screens.spec.ts.
```

## T11. Tes dan dokumen Tegami

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 11.
Tulis tests/e2e/letters.spec.ts, tambahkan ukuran di screens.spec.ts dan desktop.spec.ts. Perbarui CLAUDE.md (struktur folder dan rute) dan docs/Keputusan_atum.md (bagian baru Tegami di topik Ngobrol, cerita, dan kota). Terbitkan ulang artifact pratinjau.
Tes: tests/e2e/letters.spec.ts, tests/e2e/screens.spec.ts, tests/e2e/desktop.spec.ts; lalu seluruh e2e sekali (npm run test:e2e -- --trace off) karena ini langkah penutup.
```

## D. Deploy (setelah satu jalur selesai)

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak. Tindakan yang menyentuh produksi (menerapkan migrasi ke Supabase, deploy ke Vercel) hanya dilakukan setelah pemilik proyek menyetujuinya di chat. Kalau Playwright tidak menemukan browser versinya, jangan memasang browser baru dan jangan membuat konfigurasi sementara: jalankan tes dengan PW_CHROMIUM=/opt/pw-browsers/chromium (kalau tests/playwright.config.ts belum membacanya, tambahkan launchOptions.executablePath dari variabel itu sekali saja dan commit). Setelah push ke branch sesimu, push juga commit yang sama ke branch default claude/new-session-2823kr, tapi hanya kalau maju lurus (cek dengan git merge-base --is-ancestor origin/claude/new-session-2823kr HEAD). Kalau tidak maju lurus karena sesi lain sudah push lebih dulu, jalankan git pull --rebase origin claude/new-session-2823kr, selesaikan bentrok kecil (misalnya teks di src/strings atau preset demo) dengan mempertahankan perubahan kedua sesi, jalankan ulang typecheck dan tes yang disebut, lalu push; kalau bentroknya menyangkut logika yang sama, berhenti dan laporkan. Jangan pernah force push.

Langkah: deploy produksi atum sesuai docs/Keputusan_atum.md bagian Infrastruktur dan akun (Deploy).
Pastikan dulu: semua migrasi Supabase di supabase/migrations sudah diterapkan (bandingkan dengan list_migrations lewat konektor Supabase), dan npm run build lulus di commit yang akan dideploy.
Minta izin pemilik proyek di chat dengan menyebut commit yang akan dideploy. Setelah disetujui, buat deployment produksi lewat konektor Vercel (proyek atum, tim hamujjiws-projects, sumber GitHub hamujjiw/atum), tunggu sampai siap, lalu buka https://atumu.vercel.app dan periksa satu alur (masuk, buka peta, buka satu pelajaran). Laporkan hasilnya.
Tes: tidak ada tes baru.
```
