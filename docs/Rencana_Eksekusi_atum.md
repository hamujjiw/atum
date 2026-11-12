# Rencana Eksekusi: Paket Prompt untuk Sonnet

Disusun 12 November 2026. Semua rencana sudah dikunci di:

| Dokumen | Isi |
| --- | --- |
| `docs/Perbaikan_Suara_Partikel_atum.md` | Kata satu suku kata (partikel, angka) diam di pelajaran |
| `docs/Perbaikan_Konten_atum.md` | お待ち tertulis お町 di Okayama |
| `docs/PRD_Kostum_atum.md` | Kucing tanpa tumbuh, koban, Toko, migrasi, kostum baru |
| `docs/PRD_Tegami_atum.md` | Surat, ritme ngobrol dan cerita |
| `docs/Naskah_Surat_atum.md` dan `tools/content-generator/tegami/naskah.py` | Naskah final 15 surat (sudah diperiksa) |

## Sebelum mulai

1. **Gabungkan branch `claude/modest-bell-20saj6` ke `main`.** Semua dokumen di atas baru ada di branch itu. Sesi baru mulai dari `main`, jadi tanpa penggabungan Sonnet tidak bisa membaca rencananya.
2. **Satu langkah, satu sesi baru.** Jangan melanjutkan langkah berikutnya di sesi yang sama: konteks yang menumpuk membuat setiap putaran lebih mahal. Mulai sesi baru, tempel prompt langkah berikutnya.
3. **Model:** Sonnet untuk semua langkah di dokumen ini. Opus hanya untuk pekerjaan yang butuh penilaian dan belum ada di sini: desain kostum (PRD Kostum Bagian 9.4) dan menulis 8 cerita Okayama (PRD Tegami langkah 9).
4. **Yang perlu pemilik proyek lakukan sendiri:** menerapkan migrasi Supabase (langkah K2) sebelum deploy, menyediakan kunci Azure untuk `npm run voice`, deploy Vercel, dan menyetujui desain kostum.

## Urutan dan ketergantungan

```
Perbaikan:  P1 suara partikel   P2 お町           (bebas, kerjakan dulu, kecil)
Kostum:     K1 → K2 → K3 → K4                   (K5 desain dan K6 aset menunggu persetujuan)
Tegami:     T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T10 → T11
                                         T9 (cerita Okayama, Opus) sebelum T11
```

Jalur Kostum dan Tegami tidak saling bergantung dan bisa dikerjakan bergantian. Kalau K2 sudah selesai sebelum T5, surat otomatis ikut memberi koban (1 XP = 1 koban).

## Pembuka yang sama untuk setiap prompt

Setiap prompt di bawah diawali blok ini (sudah termasuk di prompt):

> Baca `CLAUDE.md`. Kerjakan **hanya** langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan `npm ci` kalau `node_modules` belum ada. Sebelum commit jalankan `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run check:content`, `npm run build`, dan hanya tes e2e yang disebut (`npx playwright test <berkas> --trace off`). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak.

---

## P1. Perbaikan suara partikel

```
Baca CLAUDE.md. Kerjakan hanya langkah yang disebut di bawah, sesuai dokumen yang dirujuk; jangan mengerjakan langkah lain dan jangan mengubah rencana. Baca berkas yang disebut dulu; buka berkas lain hanya kalau perlu. Jalankan npm ci kalau node_modules belum ada. Sebelum commit jalankan npm run typecheck, npm run lint, npm run format:check, npm run check:content, npm run build, dan hanya tes e2e yang disebut (npx playwright test <berkas> --trace off). Commit dengan pesan berbahasa Indonesia, push, lalu beri ringkasan singkat dan cara mencobanya. Kalau dokumen bertentangan dengan kode, berhenti dan tanyakan, jangan menebak.

Langkah: seluruh docs/Perbaikan_Suara_Partikel_atum.md.
Berkas: src/domain/voice.ts, src/services/local/audioService.ts, src/components/exercises/ChoiceExercise.tsx, tests/e2e/domain.spec.ts, CLAUDE.md (satu kalimat di docs/Keputusan_atum.md bagian Suara juga perlu disesuaikan; cari "satu suku kata").
Tes: tests/e2e/domain.spec.ts.
```

## P2. Perbaikan お町

```
[pembuka yang sama seperti P1]

Langkah: seluruh docs/Perbaikan_Konten_atum.md.
Berkas: tools/content-generator/core.py (render_text, segment, word), tools/content-generator/kota2/k7.py, tools/content-generator/kota2/k8.py, scripts/check-content.mjs.
Setelah membangun ulang konten, pastikan grep -r "お町" content kosong. npm run voice boleh dilewati kalau kunci Azure tidak ada; tulis di ringkasan.
Tes: tidak perlu e2e.
```

## K1. Kucing tanpa tumbuh

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 1 (isi lengkapnya di Bagian 5).
Berkas utama: src/domain/catGrowth.ts, src/domain/mascot.ts, src/components/ui/catRigs.ts, src/components/ui/Cat.tsx, src/components/ui/CatRig.tsx, src/screens/lesson/CatGrew.tsx, src/screens/lesson/FingerDone.tsx, src/screens/lesson/Summary.tsx, src/hooks/useStats.ts, src/services/local/progressService.ts, src/screens/profile/Profile.tsx, src/demo/presets.ts, src/strings/id.ts, src/strings/en.ts.
Cari semua pemakai dengan: grep -rln "catGrowth\|catStageOf\|CatGrew\|stage=\"" src
Lencana anak-kucing dihapus seluruhnya (PRD Kostum Bagian 12 nomor 6).
Untuk sementara FingerDone dan ringkasan menampilkan XP; koban baru ada di K2.
Tes: tests/e2e/screens.spec.ts dan tests/e2e/domain.spec.ts.
```

## K2. Koban dan koleksi

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 2 (isi di Bagian 6, 8, dan 10).
Berkas utama: src/domain/costume.ts (untuk migrasi dari ownedCostumes dan placementCostumes), src/services/types.ts, src/services/local/store.ts, src/services/local/progressService.ts, src/services/supabase/sync.ts, src/services/supabase/database.ts, tests/e2e/fakeSupabase.ts, supabase/migrations/ (berkas baru), src/screens/lesson/FingerDone.tsx, src/screens/lesson/Summary.tsx, src/screens/profile/Profile.tsx, src/components/app/DesktopNav.tsx.
Buat src/domain/closet.ts dan src/components/app/KobanIcon.tsx. Harga: Biasa 150, Spesial 300, Langka 600; pengembalian 150.
Katalog di closet.ts memakai daftar rancangan PRD Bagian 9.2 apa adanya; kostum baru (es-krim, kondektur, tukang-pos, syal, tuan) belum punya gambar, jadi tandai belum tersedia dan jangan tampilkan di Toko sampai asetnya ada.
Jangan menerapkan migrasi ke Supabase sungguhan; cukup tulis berkasnya dan sebutkan di ringkasan bahwa pemilik proyek perlu menerapkannya.
Tes: tests/e2e/domain.spec.ts (saldo, beli, migrasi) dan tests/e2e/cloud.spec.ts.
```

## K3. Hapus puzzle

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 3 (daftar di Bagian 10.1).
Berkas utama: src/components/app/CostumePuzzle.tsx, src/components/app/PuzzlePop.tsx, src/components/app/puzzleShape.ts, src/screens/lesson/LessonRoute.tsx, src/screens/lesson/Summary.tsx, src/screens/home/UnitSheet.tsx, src/screens/lesson/UnitPassed.tsx, src/screens/lesson/StageSkipRoute.tsx, src/screens/placement/Placement.tsx, src/screens/placement/SkipCelebration.tsx, src/screens/dev/CatLab.tsx, src/domain/costume.ts, src/styles/tokens.css.
Pastikan migrasi K2 tidak lagi butuh fungsi yang dihapus (pindahkan logika yang dipakai migrasi ke closet.ts dulu).
Tes: tests/e2e/costume.spec.ts (sesuaikan atau tandai bagian puzzle untuk ditulis ulang di K4), tests/e2e/screens.spec.ts.
```

## K4. Lemari dan Toko

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 4 (isi di Bagian 7 dan 8 butir 5).
Berkas utama: src/screens/wardrobe/Wardrobe.tsx, src/components/app/CostumeReward.tsx, src/components/app/CatLooks.tsx (acuan panggung dan container query), src/domain/closet.ts, src/demo/presets.ts, src/strings/id.ts, src/strings/en.ts.
Gambar kostum memakai gambar lama sebagai pengganti sementara. Kostum yang belum punya gambar tidak tampil di Toko.
Tes: tulis ulang tests/e2e/costume.spec.ts (beli dengan saldo cukup, saldo kurang, pakai, lepas, migrasi pengguna lama), tests/e2e/desktop.spec.ts.
Tutup dengan memperbarui docs/Keputusan_atum.md bagian Maskot, kucing, dan kostum (hapus keping, popup keping, kostum per tahap, kucing tumbuh; tambahkan koban dan Toko) dan menerbitkan ulang artifact pratinjau.
```

## K5 dan K6. Desain dan aset kostum

**Bukan untuk Sonnet sampai desain disetujui.** K5 (lembar desain per batch di kanvas, PRD Kostum Bagian 9.4) dikerjakan dengan Opus bersama pemilik proyek. Setelah satu batch disetujui, K6 untuk batch itu boleh diberikan ke Sonnet dengan prompt:

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Kostum_atum.md Bagian 11 langkah 6, hanya untuk kostum berikut yang desainnya sudah disetujui: <daftar id>. Acuan gambar: <tautan artifact desain yang disetujui>.
Aturan aset di Bagian 9.3. Jangan membuat kostum di luar daftar. Periksa semua suasana hati dan gerak di /gerak-kucing.
Tes: tests/e2e/costume.spec.ts, tests/e2e/domain.spec.ts (pemeriksaan aset).
```

## T1. Generator surat dan surat pertama

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 1 (isi di Bagian 6 dan 7).
Data surat: tools/content-generator/tegami/naskah.py (LETTERS). Pemeriksa naskah: tools/content-generator/tegami/check_naskah.py (jalankan dulu, harus 0 masalah).
Berkas acuan pola generator: tools/content-generator/core.py (chat, turn, said, render, segment, word), tools/content-generator/mnn1/chats.py, tools/content-generator/build.py, scripts/check-content.mjs, scripts/i18n/strings.mjs, src/services/local/contentLocale.ts.
Hanya surat-h3 yang dimasukkan di langkah ini.
Tes: npm run check:content; tidak perlu e2e.
```

## T2. Domain dan layanan surat

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 2 (isi di Bagian 5.1 dan 9).
Berkas acuan: src/domain/chat.ts, src/domain/story.ts, src/domain/srs.ts, src/domain/progressModel.ts, src/services/types.ts, src/services/local/contentService.ts, src/services/local/progressService.ts (completeChat sebagai pola completeLetter), src/hooks/.
Tes: tests/e2e/domain.spec.ts.
```

## T3. Pembaca surat

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 3 (isi di Bagian 8.3, 8.4, dan 10).
Acuan tampilan: artifact https://claude.ai/artifact/4wRL3GZXR7g1R5rX7M7XMC (baca dengan Artifact tool action read; kertas, pita kepala, garis yang menempel pada teks, jejak paw, hanko, popover arti). Tiru tampilannya, tetapi pakai komponen, token, dan pola atum, bukan HTML pratinjau.
Berkas acuan: src/components/ui/Modal.tsx, src/components/ui/useModalDialog.ts, src/components/ui/Cat.tsx (mode face), src/components/ui/pawShape.ts, komponen arti ketuk yang dipakai pelajaran (cari "HintText" dan glossary di src/components/exercises), src/app/router.tsx, src/styles/tokens.css.
Rute baru /surat/:id.
Tes: tambahkan pemeriksaan surat-h3 ke tests/e2e/screens.spec.ts (tiap lembar muat tanpa gulir di semua ukuran, jarak dasar huruf ke garis 0 sampai 3 px).
```

## T4. Amplop dan popup

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 4 (isi di Bagian 5.1, 8.1, dan 8.2).
Acuan tampilan dan gerak: artifact https://claude.ai/artifact/4wRL3GZXR7g1R5rX7M7XMC (amplop SVG dengan garis siluet saja, segel, perangko wajah, urutan animasi buka).
Berkas acuan: src/screens/home/ChatOffer.tsx, src/screens/home/chatOfferState.ts, src/screens/home/Home.tsx, bar tab di src/components/app/ (titik di tab Huruf sebagai pola titik di tab Profil), docs/Keputusan_atum.md bagian 10 (Pengecualian gerak, tambahkan amplop di sana).
Tes: tests/e2e/screens.spec.ts.
```

## T5. Soal paham, balasan, dan selesai

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 5 (isi di Bagian 6.5, 8.5, 8.6, 8.7, dan 11).
Berkas acuan: src/components/ui/ChoiceButton.tsx, src/screens/chat/ChatPlayer.tsx (giliran ketik), src/domain/chatTyping.ts (gradeClosest, toKana), src/services/local/progressService.ts.
Tes: tests/e2e/domain.spec.ts (waktu baca dan karakter per menit).
```

## T6. Surat di Profil

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 6 (isi di Bagian 8.8 dan 8.9).
Berkas acuan: src/screens/profile/Profile.tsx (kartu Lencana dan lembar bawahnya sebagai pola), src/components/ui/BottomSheet.tsx, src/screens/settings/Settings.tsx (bagian Admin), src/demo/presets.ts.
Tes: tests/e2e/screens.spec.ts.
```

## T7. Ritme ngobrol dan cerita

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 7 (isi di Bagian 5.3, termasuk perbaikan urutan obrolan dan migrasinya).
Berkas: tools/content-generator/mnn1/chats.py, tools/content-generator/mnn1/stories.py, tools/content-generator/kota2/chats2.py, tools/content-generator/core.py (chat, story), scripts/check-content.mjs, src/domain/chat.ts, src/services/local/store.ts, src/screens/home/UnitSheet.tsx.
Tes: tests/e2e/domain.spec.ts (pengguna lama dengan penghitung obrolan 5, unit tanpa naskah dilompati).
```

## T8. Konten 14 surat

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 8.
Masukkan semua surat di tools/content-generator/tegami/naskah.py ke generator. Jangan mengubah teks Jepang; kalau generator menolak suatu kalimat, berhenti dan laporkan kalimatnya.
Tes: npm run check:content.
```

## T9. Cerita Okayama (Opus, bersama pemilik proyek)

Menulis 8 cerita baru (PRD Tegami Bagian 5.3) butuh penilaian isi dan pemeriksaan kosakata seperti naskah surat. Kerjakan dengan Opus: tulis naskah, periksa dengan cara yang sama seperti `check_naskah.py`, tunjukkan ke pemilik proyek, lalu bangun di `tools/content-generator/kota2/stories2.py`.

## T10. Suara surat

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 10 (isi di Bagian 12).
Berkas: scripts/voice/texts.mjs, scripts/voice/synth.mjs, scripts/voice/pack.mjs, src/domain/voice.ts.
npm run voice butuh AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION; kalau tidak ada, siapkan kodenya dan katakan di ringkasan bahwa rekaman belum dibuat.
Tes: tests/e2e/screens.spec.ts.
```

## T11. Tes dan dokumen Tegami

```
[pembuka yang sama seperti P1]

Langkah: docs/PRD_Tegami_atum.md Bagian 13 langkah 11.
Tulis tests/e2e/letters.spec.ts, tambahkan ukuran di screens.spec.ts dan desktop.spec.ts. Perbarui CLAUDE.md (struktur folder dan rute) dan docs/Keputusan_atum.md (bagian baru Tegami di topik Ngobrol, cerita, dan kota). Terbitkan ulang artifact pratinjau.
Tes: tests/e2e/letters.spec.ts, tests/e2e/screens.spec.ts, tests/e2e/desktop.spec.ts; lalu seluruh e2e sekali (npm run test:e2e -- --trace off) karena ini langkah penutup.
```
