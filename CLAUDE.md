# Manabi: aturan proyek

Aplikasi web belajar bahasa Jepang dari nol untuk penutur bahasa Indonesia. Saat ini **Fase 1: mockup interaktif tanpa backend**.

Dokumen acuan (baca bila perlu detail):

- `docs/PRD_Fase1_Mockup_Manabi.md`: apa yang dibangun di Fase 1 dan bagaimana tampilannya.
- `docs/Master_Konsep_Kurikulum_V1_Manabi.md`: konsep produk, kurikulum, jenis latihan.
- `docs/Catatan_Sistem_Fase2_Manabi.md`: **hanya konteks**, supaya kode siap untuk Fase 2. Jangan dikerjakan.

## Perintah

```sh
npm run dev           # server pengembangan, juga bisa dibuka dari HP di jaringan yang sama
npm run build         # typecheck + build produksi
npm run typecheck
npm run lint
npm run format        # rapikan dengan Prettier
npm run format:check
npm run build:artifact  # satu berkas pratinjau di dist-artifact/manabi.html untuk artifact claude.ai
```

Sebelum commit, jalankan `typecheck`, `lint`, `format:check`, dan `build`.

## Stack

Vite 8, React 19, TypeScript 6 (strict), React Router 8 (`RouterProvider` diimpor dari `react-router/dom`, sisanya dari `react-router`), CSS Modules + design token berupa CSS variables, Plus Jakarta Sans lewat `@fontsource-variable`. Alias impor `@/` menunjuk ke `src/`.

## Aturan wajib

1. **Tanpa backend di Fase 1.** Jangan pasang Firebase, SDK autentikasi, database, atau layanan eksternal. Semua status pengguna disimulasikan di penyimpanan lokal browser.
2. **Lapisan layanan.** Komponen tidak boleh mengakses `localStorage`, `speechSynthesis`, atau status login secara langsung. Selalu lewat `src/services` (`authService`, `progressService`, `audioService`, `contentService`) dan hook di `src/hooks`. Bentuk data progres mengikuti dokumen Firestore di Catatan Fase 2 Bagian 5, supaya di Fase 2 cukup mengganti implementasinya.
3. **Teks antarmuka** seluruhnya berbahasa Indonesia dan hanya ditulis di `src/strings/id.ts`. Gaya: santai dan hangat, menyapa dengan "kamu", kalimat singkat. Pengecualian: halaman pengembangan di `src/screens/dev`.
4. **Design token.** Warna, jarak, radius, ukuran huruf, dan durasi hanya diambil dari `src/styles/tokens.css`. Jangan menulis kode warna langsung di komponen. Teks di atas isian `primary`, `success`, atau `error` memakai varian `-strong` supaya kontrasnya memenuhi WCAG AA.
5. **Teks Jepang** selalu diberi `lang="ja"` (pakai komponen `Jp` atau atribut `lang`). Font Jepang memakai font sistem dan tidak dimuat dari luar.
6. **Aksesibilitas.** Area ketuk minimal 44 x 44 px. Tombol ikon wajib punya label bahasa Indonesia. Benar dan salah dibedakan lewat warna, ikon, dan teks. Hormati `prefers-reduced-motion`. Tidak ada teks di bawah 13 px.
7. **Ringan.** Tanpa library UI atau animasi. Animasi cukup CSS, 150 sampai 250 ms.
8. **Konten** berupa JSON di `content/` dan mengikuti skema PRD Bagian 10. `id` item tidak boleh diubah setelah dipakai. `audioText` ditulis dalam kana.
9. **Tata letak** dirancang mulai dari lebar 360 px. Di layar lebar, konten berada di kolom tengah maksimal 480 px. Tidak boleh ada gulir ke samping.

## Struktur folder

```
content/              JSON kurikulum (items.json, stages.json, units/)
src/app/              App, router, layout
src/screens/          layar S01 sampai S15, satu folder per layar; dev/ untuk galeri komponen
src/components/ui/    komponen dasar: Button, IconButton, Card, ChoiceButton, ProgressBar,
                      ProgressRing, BottomSheet, Modal, Skeleton, Icon, Jp
src/components/exercises/  L01 sampai L07 dan lembar umpan balik
src/services/         kontrak layanan (types.ts), implementasi local/, pemilihan di index.ts
src/domain/           logika murni tanpa React: SRS, streak, XP, antrean soal, normalisasi, penempatan
src/hooks/            hook untuk membaca layanan
src/strings/id.ts     seluruh teks antarmuka
src/demo/             preset mode demo
src/styles/           tokens.css, reset.css, global.css
tests/e2e/            Playwright
```

## Cara kerja

- Ikuti urutan PRD Bagian 15. Setelah setiap langkah: commit, beri ringkasan singkat dan cara mencobanya, lalu tunggu persetujuan sebelum lanjut.
- `BottomSheet` dan `Modal` memakai elemen `<dialog>` bawaan lewat `useModalDialog`: fokus dan tombol Esc ditangani browser, animasi keluar lewat atribut `data-closing`.

## Keputusan yang sudah diambil

- Aturan SRS, XP, target harian, dan streak memakai rumus di Catatan Fase 2 Bagian 7 sampai 9.
- Alur E: ditambah satu pelajaran contoh pendek di H8 (ア イ ウ エ オ) dan di Unit 1 (salam), supaya hasil tes penempatan punya pelajaran pertama yang bisa dimainkan.
- Tamu yang membuka pelajaran kedua melihat modal S09 tanpa tombol "Nanti saja". Tombol di modal itu membawa ke S10.
- Pratinjau mockup dipublikasikan sebagai artifact claude.ai dari `dist-artifact/manabi.html` (build mode `artifact`: satu berkas, font tertanam, router memori lewat `.env.artifact`). Terbitkan ulang ke artifact yang sama setiap selesai satu langkah.
- Galeri komponen ada di `/_komponen`. Untuk sementara `/` diarahkan ke sana sampai S01 dan S04 dibuat. Nanti galeri hanya tampil di mode demo.
