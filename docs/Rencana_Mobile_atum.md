# Rencana Mobile atum (Android dan iOS)

Status: **berjalan (M1 dan M2 selesai dan sudah digabung; M3 sampai M5 belum)**. Dokumen ini catatan hidup: centang butir yang selesai dan tulis ringkasan singkat di bagian Log setiap kali satu fase beres.

## 1. Keputusan yang sudah final

- **Satu repo** (`hamujjiw/atum`), **Capacitor** untuk Android dan iOS, bukan TWA. Folder `android/` dan `ios/` berada di samping kode web.
- **Kualitas Android dan iOS setara**: satu kode, fitur native dipasang ke dua platform sekaligus.
- **Backend tetap Supabase**: akun, progres, dan sinkron sama dengan web. Tidak ada layanan eksternal baru tanpa keputusan pemilik.
- **Android dan iOS rilis bersamaan, paling lambat Februari 2027** (25 Desember 2026, menggantikan rencana Android lebih dulu). Akun Google Play didaftarkan akhir Desember. Akun Apple Developer didaftarkan begitu Maneki gelombang 1 laku, paling lambat pertengahan Januari.
- **Rilis pertama dipotong**: isi sama dengan web ditambah syarat wajib toko. Ditunda: pembayaran, mode offline penuh, Mandarin. Pengingat belajar **tidak** ditunda (25 Desember 2026), lihat Fase 3.
- **Gerbang sebelum rilis** (25 Desember 2026): semua alur utama diaudit lebih dulu (mengetik, suara, simpanan progres, pembayaran di web), lalu 20 sampai 30 tester memakai atum di HP asli selama closed testing. Tidak rilis kalau masih ada laporan yang mengganggu belajar.
- Semua pekerjaan berat untuk kedua platform ditargetkan selesai **sebelum 16 Januari 2027**.
- Pemilik tidak punya HP Android: tes harian lewat emulator Android Studio, HP asli lewat closed testing. iOS lewat simulator Xcode dan iPhone pemilik dengan Apple ID gratis.

## 2. Temuan dari kode saat ini (yang memengaruhi rencana)

| Area | Keadaan sekarang | Dampak di app |
| --- | --- | --- |
| Login Google | `google.ts`: redirect ke Google dengan `response_type=id_token`, kembali ke `/masuk/lanjut#id_token=...`, lalu `signInWithIdToken`. Tanpa `VITE_GOOGLE_CLIENT_ID` dipakai `signInWithOAuth`. | Redirect ke halaman web tidak bisa kembali ke app. **Ganti dengan plugin login Google native** yang menghasilkan ID token, lalu tetap memakai `signInWithIdToken` (bagian yang sudah ada dipakai ulang). |
| Tautan email | `emailRedirectTo` dan `redirectTo` menunjuk `https://atum.pet/masuk/lanjut` dan `/masuk/sandi-baru`. | Butuh **App Links** (Android, `/.well-known/assetlinks.json`) dan **Universal Links** (iOS, `/.well-known/apple-app-site-association`) supaya tautan itu membuka app. Tanpa itu, tautan membuka browser dan sesi tidak masuk ke app. |
| Suara | Paket `voice-*.bin` (sekitar 350 MB) dibundel Vite ke `dist/assets/` dengan nama berhash dan dimuat lewat `fetch`. | Kalau `dist` disalin utuh ke app, ukuran app sekitar 350 MB (melewati batas wajar AAB). **Build mobile harus mengeluarkan paket suara dari bundel** dan memuatnya dari `https://atum.pet/assets/...` (lihat risiko R1). |
| Service worker | `main.tsx` mendaftarkan `/sw.js` di build produksi. | Di dalam app tidak dibutuhkan dan bisa bentrok dengan cache WebView. **Matikan saat berjalan native.** |
| CSP | Ada di `public/_headers` (header server), jadi tidak berlaku di app yang dimuat dari berkas lokal. | Tambahkan CSP lewat `<meta>` khusus build mobile, dengan `connect-src` dan `media-src` mengizinkan `https://atum.pet` dan Supabase. |
| Penyimpanan | `store.ts` memakai `localStorage` lewat layanan (benar, komponen tidak mengaksesnya langsung). | Di iOS, data WebView bisa dibersihkan sistem saat ruang penuh. Progres tamu berisiko hilang. Opsi: salin ke penyimpanan native Capacitor (Preferences) di dalam `store.ts`. |
| Muat pertama | `check:load` membatasi muatan sebelum render pertama (ID sekitar 1126/1201 KB, EN 1214/1350 KB per 22 Desember 2026). | **Semua kode Capacitor harus dimuat malas** (`import()` hanya saat native), supaya web tidak tembus batas. |

## 3. Fase dan PR

Setiap PR: `typecheck`, `lint`, prettier untuk berkas yang berubah, `check:content`, `build`, `check:load`, dan tes e2e yang relevan. **Web atum.pet tidak boleh berubah perilakunya** karena pekerjaan mobile.

### Fase 1: Kerangka (PR M1)

- [x] Pasang `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/ios`; `capacitor.config.ts` (appId `pet.atum.app`, nama `atum`, `webDir: dist-mobile`).
- [x] Mode build `vite build --mode mobile` ke `dist-mobile/`: tanpa service worker, tanpa paket suara maupun PDF Buku Paw, URL suara dan Buku Paw absolut ke `https://atum.pet`, CSP `<meta>` dengan hash sha256 otomatis dari skrip inline `index.html`, pengambilan biner lintas asal via `CapacitorHttp` di shell native, penyimpanan PDF Buku Paw lewat `@capacitor/filesystem` + `@capacitor/share`, dan resolusi paket suara stabil lewat `https://atum.pet/voice-manifest.json`.
- [x] Penanda native di satu tempat (`src/services/platform.ts`) yang dipakai layanan, bukan komponen.
- [x] Ikon dan splash dari aset SVG paw atum (`scripts/mobile/assets.mjs`), warna status bar dari token atum, safe area (notch dan Android 15–17 edge-to-edge), tombol back Android mengikuti router.
- [x] `.gitignore`: keystore, `google-services.json`, `GoogleService-Info.plist`, sertifikat dan profil Apple, `android/app/release/`, `dist-mobile/`.
- **Selesai kalau**: app terbuka di emulator Android dan simulator iPhone, satu Paw bisa dimainkan sebagai tamu, suara terdengar, dan build web tetap sama (`check:load` lulus). *(Catatan: emulator Android API 37 sudah teruji penuh sampai Paw 1 dengan suara jarak jauh dari `https://atum.pet` dan tombol back; proyek iOS `CapApp-SPM` sudah sinkron, sementara uji simulator iPhone menunggu unduhan runtime iOS Simulator di Xcode.)*

### Fase 2: Akun dan data (PR M2, M3)

- [x] M2: login Google native (Android dan iOS) via `@capgo/capacitor-social-login` menghasilkan ID token, lalu `signInWithIdToken` dengan nonce, memakai alur di `authService.ts` dan `google.ts`.
- [x] M2: Sign in with Apple di iOS, kodenya siap di balik penanda `VITE_APPLE_SIGN_IN=1` sampai akun Apple aktif. Build iOS tetap berjalan tanpa itu.
- [ ] M3: App Links dan Universal Links untuk `/masuk/lanjut` dan `/masuk/sandi-baru` (intent filter Android sudah dipasang; berkas `.well-known` di `public/` menunggu sidik jari kunci dan Team ID dari pemilik).
- [ ] M3: penyimpanan tamu di iOS lewat Preferences di `store.ts`, dengan migrasi sekali dari `localStorage`.
- **Selesai kalau**: masuk, keluar, daftar email, atur ulang sandi, dan sinkron progres berjalan di emulator Android; di iOS berjalan sejauh yang bisa tanpa akun berbayar.

### Fase 3: Rasa native dan stabilitas (PR M4)

- [ ] Suara: buka kunci di ketukan pertama, lanjut setelah app kembali dari latar belakang, tetap terdengar sesuai perilaku tombol senyap iPhone yang diputuskan.
- [ ] Getar lewat `@capacitor/haptics`, mengikuti pengaturan bunyi dan getar yang sudah ada.
- [ ] Pengingat belajar lewat `@capacitor/local-notifications`, bergaya pesan dari kucing pengguna (aturan dan teksnya di `docs/Keputusan_atum.md` bagian 9, Notifikasi aplikasi mobile). Kodenya baru sebagian dan belum digabung. Dijadwalkan di HP tanpa server, jam dan mati-nyalanya dipilih pengguna, izin diminta sesudah satu Paw selesai (bukan saat pertama dibuka), dan tidak muncul kalau hari itu sudah belajar. Jamnya boleh meleset beberapa menit, jadi tidak meminta izin alarm tepat waktu.
- [ ] Cek ukuran layar HP umum, tanpa gulir ke samping, keyboard tidak menutupi soal ketik.
- **Selesai kalau**: satu sesi Paw penuh, Ulangan, dan obrolan kucing mulus di emulator dan simulator, dengan screenshot 375 x 660 dalam bahasa Indonesia dan Inggris.

### Fase 4: Siap toko (PR M5)

- [ ] Build rilis Android (AAB) bertanda tangan dengan keystore **di luar repo**; versi dan nomor build dari `package.json`.
- [ ] Bahan halaman toko: deskripsi id dan en, kata kunci, screenshot kucing berkostum, ikon 512 px, gambar fitur.
- [ ] Halaman Privasi dan Tentang diperbarui untuk versi app (data yang sama dengan web, tanpa pelacakan tambahan).
- [ ] Checklist internal testing dan closed testing Play, serta checklist iOS (bagian 5).

## 4. Risiko dan mitigasi

| Kode | Risiko | Mitigasi |
| --- | --- | --- |
| R1 | **Nama paket suara berhash berganti saat isi suara berubah, dan atum.pet hanya menyimpan berkas deploy terbaru.** App yang belum diperbarui bisa meminta berkas suara yang sudah tidak ada. | **Dipilih: manifest suara dinamis di `atum.pet` (`voice-manifest.json` + indeks JSON per ember).** Setiap build produksi web menerbitkan `/voice-manifest.json` yang menunjuk ke berkas `assets/voice-index-<ember>-<hash>.json` (memuat pasangan offset klip dan URL `voice-*.bin` terbaru dari deploy yang sama). App mobile mengambil manifest ini lewat `CapacitorHttp` (dicache di `atum-voice-index-v1`), jatuh mulus ke indeks bawaan saat luring/sebelum deploy pertama, dan otomatis menyegarkan manifest bila menemui 404/HTML setelah deploy baru. Dengan begitu, app versi lama tidak ikut rusak saat `npm run voice` dan deploy web berjalan, tanpa perlu menumpuk paket `.bin` lama di hosting. |
| R2 | Closed testing Play butuh 12 tester aktif selama 14 hari berturut-turut (akun pribadi baru). | Rekrut 20 sampai 30 tester dari pengguna atum lewat Google Group yang mereka ikuti sendiri. Closed testing mulai paling lambat 16 Januari 2027 supaya rilis Februari masih terkejar. |
| R3 | Review Apple menolak app yang dianggap sekadar situs web. | Aset di dalam app, login native, getar, dan perilaku offline dasar. Siapkan catatan review dan akun demo. |
| R4 | Login Google native berbeda per platform (client ID Android, iOS, dan web). | Client ID dibuat pemilik di Google Cloud; nonce tetap dicek Supabase. Tes di emulator dengan akun Google uji. |
| R5 | `check:load` tembus batas. | Semua plugin dimuat malas dan hanya di native; jalankan `check:load` di setiap PR. |
| R6 | Data tamu iOS hilang. | Preferences sebagai salinan utama di native (Fase 2). |

## 5. Checklist untuk pemilik

### Saat akun Google Play aktif

- [ ] Bayar dan verifikasi akun pengembang ($25, sekali).
- [ ] Buat app "atum" di Play Console, isi kebijakan privasi (`https://atum.pet/tentang/privasi`) dan kuesioner konten.
- [ ] Buat keystore rilis, simpan di tempat aman di luar repo, dan catat sidik jari SHA-256 untuk `assetlinks.json` dan client ID Google Android.
- [ ] Buat Google Group tester dan buka internal testing, lalu closed testing.

### Saat akun Apple Developer aktif

- [ ] Daftar Apple Developer Program ($99 per tahun).
- [ ] Buat App ID dengan kemampuan Sign in with Apple dan Associated Domains, catat Team ID untuk `apple-app-site-association`.
- [ ] Buat client ID Google iOS dan layanan Sign in with Apple, isi ke pengaturan Supabase Auth.
- [ ] Nyalakan penanda Sign in with Apple, kirim build ke TestFlight, lalu ajukan review.

## 6. Yang perlu diputuskan pemilik

1. ~~Mitigasi R1 (lokasi suara untuk app) sebelum rilis publik.~~ *(Sudah dipilih dan dipasang: `/voice-manifest.json` + indeks JSON per ember di `atum.pet` dengan refresh otomatis di app mobile.)*
2. Tombol senyap iPhone: suara atum ikut mati saat mode senyap, atau tetap berbunyi seperti app belajar pada umumnya.

Nama app dan ID paket sudah dipasang: atum, `pet.atum.app`.

## 7. Log

- 20 Desember 2026: rancangan pertama ditulis dari kode di `claude/new-session-2823kr` (`77f1094`).
- 20 Desember 2026: M1 + M2 selesai di branch `feat/mobile-capacitor-m1-m2` (Capacitor 9, proyek `android/` dan `ios/` SwiftPM, build `dist-mobile/` tanpa SW/suara/PDF, `CapacitorHttp` untuk suara & Buku Paw dari `https://atum.pet`, ikon + splash + `SystemBars` safe area + hardware back Android, login Google native + Sign in with Apple di balik `VITE_APPLE_SIGN_IN=1`). Teruji langsung di emulator Android API 37 (tamu sampai Paw 1, klip suara jarak jauh terunduh tanpa galat CORS, tombol back berjalan, `check:load` web lulus tanpa tambahan byte). Uji simulator iOS menunggu unduhan runtime iOS Simulator di Xcode.
- 20 Desember 2026: perbaikan review PR #416: tambah `android/` & `ios/` ke `.prettierignore`; buang header CORS & `/buku/*` dari `public/_headers` dan `vercel.json`; hitung hash sha256 CSP mobile otomatis dari skrip inline `index.html`; hapus `scopes` Google Sign-In di Android; daftarkan `CFBundleURLTypes` iOS lewat `GoogleSignIn.xcconfig` yang disinkron otomatis dari `VITE_GOOGLE_IOS_CLIENT_ID`; simpan & bagikan PDF Buku Paw lewat `@capacitor/filesystem` + `@capacitor/share`; arahkan tombol Back Android di tengah sesi ke konfirmasi keluar `LessonPlayer`/`ChatPlayer`; dan tambahkan `voice-manifest.json` + indeks JSON per ember agar app versi lama tetap tahan deploy suara baru.
- 25 Desember 2026: jadwal, gerbang sebelum rilis, dan arah notifikasi diperbarui. Halaman beli hanya ada di web; di app tidak ada tombol beli pada rilis pertama.
