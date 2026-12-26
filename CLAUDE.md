# atum: aturan proyek

Aplikasi web belajar bahasa Jepang dari nol untuk penutur bahasa Indonesia (jalur JLPT N5–N3 aktif: 7 kota × 24 = 168 Paw, `paw-01`–`paw-168`; ditambah 96 Paw N2 terkunci, `paw-169`–`paw-264`), dengan akun dan simpanan progres di Supabase. Daftar lengkap dokumen ada di `docs/README.md`.

Dokumen acuan utama (baca bila perlu detail):

- `docs/Status_atum.md`: **baca dulu**, satu halaman tentang yang sudah live, yang ditahan, dan aturan keras pemilik.
- `docs/README.md`: daftar isi seluruh dokumen aktif di `docs/`.
- `docs/Pedoman_Kurikulum_atum.md`: **acuan tertinggi kurikulum** (G1 sampai G47, termasuk selingan kartu G7 dan batas G10 merata Paw 1–168 aktif); kalau berbeda dengan Landasan, Pedoman yang berlaku.
- `docs/Keputusan_atum.md`: semua keputusan produk dan teknis yang sudah diambil, per topik (lihat bagian Keputusan di bawah).
- `docs/Cetak_Biru_Kota_atum.md`: patokan bentuk, kepadatan, dan alur kota baru (diukur `node scripts/city-metrics.mjs`, diperiksa `check:content`) beserta pengecualian bernama dan daftar periksa PR kota baru.
- `docs/Pedoman_Tata_Letak_Soal_atum.md`: skala tipografi dan aturan tata letak teks Jepang di layar belajar.
- `docs/Standar_Kualitas_Produk_atum.md`: **standar kualitas produk satu pintu** untuk layar soal, suara/haptic, layar hasil, Tab Ulangan/Ujian, Rangkuman Pola, performa, dan daftar periksa PR.
- `docs/Landasan_Kurikulum_atum.md`: catatan riset di balik kurikulum.
- `docs/Rancangan_N4_48_Paw_atum.md`, `docs/Penyelarasan_Pola_N4_atum.md`, `docs/Penyelarasan_Pola_N3_atum.md`, `docs/Rancangan_N2_atum.md`: pemetaan pola N4, N3, dan N2.
- `docs/arsip/`: dokumen lama yang sudah digantikan. Riwayat saja, jangan dijadikan acuan.
- `docs/Standar_Desain_atum.md`: **bentuk tampilan yang berlaku sekarang** dan komponen yang harus dipakai layar baru. Kanvas eksplorasi lama (https://claude.ai/artifact/LERxh78aDdQutcgKFHvtDG) hanya riwayat.

## Perintah

```sh
npm run dev           # server pengembangan, juga bisa dibuka dari HP di jaringan yang sama
npm run build         # typecheck + build produksi
npm run typecheck
npm run lint
npx prettier --write <berkas yang berubah>   # jangan merapikan seluruh repo
npx prettier --check --ignore-unknown <berkas yang berubah>
npm run check:load      # sesudah build: layar pembuka ada di index.html dan muatan sebelum render pertama di bawah batas
npm run check:content   # periksa struktur soal, aturan "kenalkan dulu, baru uji", dan cetak biru kota
node scripts/city-metrics.mjs   # tabel metrik kota berdampingan (Cetak Biru Kota)
npm run test:e2e        # tes Playwright di tests/e2e (menjalankan server pengembangan sendiri)
npm run build:artifact  # satu berkas pratinjau di dist-artifact/atum.html untuk artifact claude.ai (https://claude.ai/artifact/Fsibo8Jz6EfMsHNhWRAuJL, "Mockup atum")
npm run voice           # klip suara Azure Speech (AZURE_SPEECH_KEY dan AZURE_SPEECH_REGION) ke src/assets/voice
python3 tools/voice/ha_he.py    # dengarkan klip ber-は/へ sesudah npm run voice, ulangi sampai "0 salah" (Keputusan bagian 8, Audit bunyi)
python3 tools/voice/nada.py     # cari kalimat kana yang nadanya meleset dan tulisan kanji penggantinya, lalu synth.mjs dan nada.py --dengar
python3 tools/voice/bacaan.py   # cocokkan furigana dan kana semua teks berkanji dengan kamus Jepang
python3 tools/content-generator/audit.py   # audit konten tanpa menulis: kanji tanpa kartu, kata kana yang kanjinya sudah berkartu, kata, kosakata, dan kanji per kota dan unit
python3 tools/content-generator/build.py   # bangun ulang content/ dari spesifikasi kurikulum, lalu npx prettier --write "content/**/*.json"
python3 tools/content-generator/jembatan.py   # pemeriksa jembatan: beban per sesi dan unit naik paling banyak 30% (akhir kota ke awal kota berikutnya, dan antar-unit)
python3 tools/scene-generator/scenes.py src/assets/scene   # gambar ulang latar obrolan kucing
node tools/scene-generator/shinkansen3d/render.mjs <folder dengan node_modules/three> <keluaran>   # render ulang kereta dan bidikan 3D (three.js lewat Playwright), lalu salin ke src/assets/kota
node tools/memory-art/build.mjs   # bangun ulang content/kana-hints.json dan content/kanji-hints.json (cara ingat huruf) dari letters.mjs dan kanji.mjs di folder yang sama
python3 tools/buku-jft/build.py --check --manifest src/domain/bukuJftManifest.json   # periksa 16 bab Buku JFT dan tulis isi halaman dengarnya; cetak PDF lewat tools/buku-jft/render.mjs
node --experimental-strip-types tools/letter-art/build.mjs   # bangun ulang perangko dan pemandangan surat Tegami per kota di src/assets/surat
node tools/costume-art/build.mjs [folder]   # bangun ulang gambar set lama di src/components/ui/setArtData.ts (dan folder/sets.json untuk costume-check)
node tools/costume-check/check.mjs <sets.json> [folder]   # pemeriksaan otomatis sambungan kostum per frame (PRD Kostum Set 4.7), contoh masukan tools/costume-check/contoh-set.json; set `fill: true` dan `hideArms: true`, markup `head`, `body`, `back` seperti di setArtData.ts
```

Sebelum commit, jalankan `typecheck`, `lint`, Prettier untuk berkas yang berubah, `check:content`, `build`, lalu `check:load`. Jalankan `test:e2e` setelah mengubah alur atau konten.

## Stack

Vite 8, React 19, TypeScript 6 (strict), React Router 8 (`RouterProvider` diimpor dari `react-router/dom`, sisanya dari `react-router`), CSS Modules + design token berupa CSS variables, Plus Jakarta Sans 600, 700, dan 800 lewat `@fontsource/plus-jakarta-sans`. Alias impor `@/` menunjuk ke `src/`.

## Aturan wajib

1. **Backend terbatas.** Satu-satunya backend adalah Supabase (`@supabase/supabase-js`) untuk akun (Google dan email) dan simpanan progres, lewat `src/services/supabase/`. Jangan menambah layanan eksternal lain. Progres tetap dipakai dari penyimpanan lokal browser dan dikirim ke akun di belakang; tamu tidak pernah dikirim ke server. Supabase hanya aktif kalau `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY` diisi (build produksi di Cloudflare), bukan di `npm run dev` biasa maupun pratinjau artifact, yang memakai akun simulasi. Pengecualian lain: Cloudflare Web Analytics (anonim dan tanpa cookie), disisipkan Cloudflare di atum.pet, bukan dari kode aplikasi; dan Cloudflare Turnstile (pengecekan bot) di form email daftar, masuk, dan lupa sandi, hanya aktif kalau `VITE_TURNSTILE_SITE_KEY` diisi (keputusan pemilik 24 Desember 2026). Email akun (konfirmasi daftar, atur ulang sandi) dikirim Supabase lewat SMTP Resend dari noreply@atum.pet; aplikasi tidak memanggil Resend langsung (ringkasan harian Saran & kritik dikirim database Supabase lewat API Resend ke kotak masuk atum sendiri). Pembayaran paket diproses DOKU, hanya lewat Edge Function Supabase `bayar` dan `bayar-notifikasi`; kuncinya disimpan sebagai secret Supabase dan aplikasi tidak pernah memanggil DOKU langsung (Keputusan bagian Pembayaran). Semuanya dijelaskan di halaman Privasi.
2. **Lapisan layanan.** Komponen tidak boleh mengakses `localStorage`, pemutar suara, atau status login secara langsung. Selalu lewat `src/services` (`authService`, `progressService`, `audioService`, `contentService`) dan hook di `src/hooks`. Suara Jepang hanya dari rekaman Azure; `speechSynthesis` tidak boleh dipakai. Bentuk data progres tersinkron lewat Supabase (`src/services/supabase/database.ts`).
3. **Teks antarmuka** ditulis dalam bahasa Indonesia di `src/strings/id.ts` (bahasa bawaan aplikasi sendiri bahasa Inggris, Indonesia hanya bila dipilih pengguna; lihat Keputusan bagian 7), dengan terjemahan bahasa Inggris berbentuk sama di `src/strings/en.ts` (bertipe `Strings`, jadi kunci yang kurang ketahuan saat typecheck). Komponen mengimpor `t` dari `@/strings`, bukan dari salah satu berkasnya. Gaya gen Z yang tetap sopan: santai dan hangat, menyapa dengan "kamu", pengguna menyebut dirinya "aku", kalimat singkat. Hindari ungkapan kaku atau terasa seperti mesin ("Tepat sekali", "Sepertinya mudah saja bagimu", "seorang", "tersebut"), jangan menutup setiap kalimat dengan "ya", dan jangan memakai tanda pisah di tengah kalimat. Halaman Tentang, Sumber, dan Privasi memakai bahasa yang lebih formal. Kurikulum mengikuti tingkat JLPT, jadi teks antarmuka dan konten boleh menyebut N5, N4, dan JLPT (misalnya "Ujian N5", "Simulasi N5"; keputusan pemilik 2 Desember 2026, Keputusan bagian 2 Informasi JLPT), tetapi tidak menjanjikan lulus ujian resmi. Teks antarmuka dan konten tidak menyebut buku acuan atau merek lain. Terjemahan kalimat Jepang bentuk sopan tetap memakai "Saya" dan "Apakah". Kalimat identitas atau jenis (N1はN2です) diterjemahkan dengan "adalah" ("Saya adalah guru.", "Ini adalah buku saya."), kecuali nama diri ("Saya Rina."), perkenalan ("Ini Pak Tanaka."), kepemilikan, tempat, waktu, kata sifat, dan kalimat negatif. Kalimat tanya mengikuti konteks: identitas orang (pekerjaan, kewarganegaraan) memakai "adalah" ("Apakah Pak Tanaka adalah karyawan?"), sedangkan benda, tempat, waktu, sifat, dan kalimat dengan "juga" tetap tanpa "adalah" ("Apakah ini buku?", "Apakah orang itu juga orang Indonesia?"). Bahasa Inggrisnya mengikuti gaya yang sama: santai tapi rapi, menyapa dengan "you", kalimat pendek, tanpa ungkapan kaku ("Great job!" berulang, "Let's dive in", "embark", "journey") dan tanpa tanda pisah di tengah kalimat. Pengecualian: halaman pengembangan di `src/screens/dev`.
4. **Design token.** Warna, jarak, radius, ukuran huruf, dan durasi hanya diambil dari `src/styles/tokens.css`. Jangan menulis kode warna langsung di komponen. Palet: ai (utama), washi (latar), sumi (teks), matcha (benar), err (salah), yama (selesai, emas), beni (streak), ditambah warna tahap asagi, fuji, koke, kaki, momo, cha, dan enji. Warna tahap diambil dari `--tahap*`, dipilih lewat atribut `data-tahap` (0 beni, 1 ai, 2 asagi, 3 fuji, 4 koke, 5 kaki, 6 momo, 7 cha, 8 enji); nilainya dari nomor tahap di kotanya (`tahapOf(stage)`), bukan id tahap, supaya tahap yang berurutan tidak pernah sewarna. Teks putih hanya di atas isian yang kontrasnya memenuhi WCAG AA.
5. **Font.** Satu-satunya font untuk teks Latin adalah Plus Jakarta Sans. Ketebalan lewat token: `--font-weight` 600 untuk teks biasa, `--font-weight-strong` 700 untuk tombol dan h3, `--font-weight-heavy` 800 untuk h1 dan h2, ditambah `--font-weight-jp-reading` 400 khusus kotak bacaan Jepang di ujian (keputusan pemilik 5 Desember 2026). Jangan menambah font lain, ketebalan lain, atau monospace. Kana dan kanji memakai font sistem Jepang (`--font-jp`) dan tidak dimuat dari luar.
   **Skala tipografi:** teks Latin hanya memakai tujuh peran `--type-hero`, `-display`, `-title`, `-heading`, `-body`, `-caption`, dan `-label` di `tokens.css`, ditambah satu peran khusus judul soal `--type-question` (18 px, 700 di HP; desktop memakai `-title`); tiap peran punya token ukuran, ketebalan (`-weight`), dan tinggi baris (`-leading`) yang ditulis bersama. Teks Jepang memakai skala `--jp-xs` 16, `-sm` 18, `-base` 20, `-md` 22, `-lg` 28, `-xl` 40, dan `-hero` 64 px (huruf besar kartu huruf tetap 64). Ukuran di layar belajar dipilih dari jumlah huruf dan lebar terhitung oleh fungsi murni di `src/domain/layoutScale.ts` (`docs/Pedoman_Tata_Letak_Soal_atum.md`), bukan diukur di browser; komponen memakainya lewat `useLayoutScale` dan prop `size` pada `HintText`. Jangan menulis `font-size` dalam px di komponen (pengecualian: `screens/dev`, surat Tegami, ikon tab, logo Splash). Judul layar, isi utama, dan tombol berbaris di satu sumbu tengah; rata kiri hanya untuk daftar, gelembung, dan paragraf panjang.
   **Teks Jepang** selalu diberi `lang="ja"` (pakai komponen `Jp` atau atribut `lang`).
6. **Aksesibilitas.** Area ketuk minimal 44 x 44 px. Tombol ikon wajib punya label bahasa Indonesia. Benar dan salah dibedakan lewat warna, ikon, dan teks. Hormati `prefers-reduced-motion`. Tidak ada teks di bawah 13 px kecuali semua furigana: 0,5 em dari huruf dasarnya (standar cetak Jepang) dengan batas bawah 11 px dan tanpa batas atas (lihat Keputusan bagian 6).
7. **Ringan.** Tanpa library UI atau animasi. Animasi cukup CSS, 150 sampai 250 ms. Gerak yang lebih panjang hanya untuk pengecualian yang terdaftar di `docs/Keputusan_atum.md` (bagian Pengecualian gerak); gerak panjang yang baru harus didaftarkan di sana. Semuanya mati di `prefers-reduced-motion`.
8. **Konten** berupa JSON di `content/` dan mengikuti skema yang diperiksa `scripts/check-content.mjs`. `id` item tidak boleh diubah setelah dipakai. `audioText` ditulis dalam kana.
9. **Tata letak** dirancang mulai dari lebar 360 px. Tidak boleh ada gulir ke samping. Layar yang isinya satu langkah (soal dan lembar umpan balik, ringkasan sesi, pemberitahuan romaji, kenalan, adopsi, onboarding, tes awal, masuk) harus muat tanpa gulir di 375 x 660 (iPhone mini di Safari); jangan memberi jarak atau tinggi minimum yang hanya mengisi ruang. Pemutar soal punya tingkat rapat `max-height: 720px` dan ringkasan `max-height: 760px`; kenalan, adopsi, onboarding, dan sambutan punya tingkat rapat `max-height: 680px` atau `700px` (HP Android 360 x 640, iPhone SE) dan `600px` (320 x 568), serta tingkat HP tinggi `min-height: 820px` yang memperbesar isi dan menaruhnya di tengah supaya tidak ada ruang kosong panjang di atas tombol. Ukuran yang diuji `tests/e2e/screens.spec.ts`: 360 x 640, 375 x 660, 375 x 667, 390 x 844, 412 x 915, dan 430 x 932 harus muat tanpa gulir; batas terkecil yang didukung 360 x 640, sedangkan 320 x 568 boleh bergulir sedikit. Di desktop (≥ 1024 px) layar satu langkah memakai satu blok di tengah layar: isi dan tombol utama menempel (tombol tepat di bawah pilihan, tanpa bar bawah). Halaman daftar (peta, tab, pengaturan, tentang) boleh digulir, tapi tetap tanpa ruang kosong yang tidak perlu. Di bawah 1024 px semua layar memakai kolom tengah maksimal 480 px. Mulai 1024 px semua layar memakai tata letak desktop (lihat Keputusan), kecuali halaman pengembangan.
10. **Komentar kode seperlunya.** Tulis komentar hanya untuk hal yang tidak jelas dari kodenya.

## Struktur folder

```
content/              JSON kurikulum: items.json, stages.json, units/, exams/, placement.json, kana.json, i18n/en.json (kamus terjemahan), signs.json (papan kota), stories.json (cerita bergambar),
                      glossary.json (petunjuk ketuk untuk partikel dan nama), strokes.json (goresan KanjiVG),
                      chats.json (naskah obrolan kucing per unit), letters.json (surat Tegami)
src/app/              App, router, penjaga rute (guards.tsx), TabLayout
src/screens/          layar S01 sampai S16, satu folder per layar (words/ untuk tab Kata, chat/ untuk obrolan kucing, story/ untuk cerita bergambar, letter/ untuk surat Tegami di rute /surat/:id: amplop, pembaca, soal paham, balasan); dev/ untuk galeri komponen
src/components/ui/    komponen dasar: Button, IconButton, Card, ChoiceButton, ProgressBar,
                      ProgressRing, BottomSheet, Modal, Skeleton, Icon (gambar ikon di iconGlyphs.tsx), Jp, Cat, Paw, Logo; kostum satu set di
                      setArt.ts (applySet) dengan gambar di setArtData.ts, pakaian obrolan dan tuan rumah di costumeArt.ts
src/assets/cat/rig/   maskot ber-rig: {atum,miko,ace,mochi}-remaja.svg (kucing tidak tumbuh, satu bentuk)
src/assets/scene/     latar obrolan kucing (11 tempat) dan koper, dibuat tools/scene-generator/scenes.py
src/assets/surat/     perangko dan pemandangan kaki surat per kota, dibuat tools/letter-art
src/assets/kota/      render 3D dari layar tiba lama yang disimpan untuk layar penggantinya: tiba-latar.jpg, tiba-kereta.png, tiba-jauh.jpg, tiba-dekat(-buka).jpg (shinkansen3d)
src/components/exercises/  L01 sampai L09 (L08 menulis huruf)
src/components/player/     pemutar pelajaran, kartu penjelasan, lembar umpan balik, pop kombo (ComboPop)
src/components/app/        bar statistik, bar tab dan ikonnya (TabIcons), toast, hadiah terbang (RewardFly), Segmented/Switch, BarChart, Page.module.css,
                           ikon Toko dengan titik merah dan pantulan (ShopButton), maskot hias CatPile, hadiah set lemari (CostumeReward)
src/services/         kontrak layanan (types.ts), implementasi local/, akun dan sinkron Supabase di supabase/, pemilihan di index.ts
src/domain/           logika murni tanpa React: SRS, streak, XP, antrean soal, normalisasi, penempatan,
                      penyusun sesi (sessionMix), sesi huruf dan kanji, furigana (hints)
src/hooks/            hook untuk membaca layanan
src/strings/          teks antarmuka: id.ts, terjemahan en.ts, dan index.ts yang memilih sesuai bahasa
src/demo/             preset mode demo
src/styles/           tokens.css, reset.css, global.css
tests/                playwright.config.ts dan tsconfig.json untuk tes
tests/e2e/            Playwright; cloud.spec.ts memakai Supabase tiruan (fakeSupabase.ts) di server uji port 5198
tools/content-generator/  generator konten: core.py (pembangun soal), build.py (menulis content/), merge-en.mjs,
                      spesifikasi Fukuoka di kota1/ (g1.py sampai g8.py, chats1.py, stories1.py, pemeriksa pedoman.py) dan kota lain per tahap di mnn1/ (t1.py sampai t8.py, focus.py, signs.py; nama folder lama, id konten tidak berubah),
                      letters.py (pembangun surat) dan tegami/ (naskah surat; check_naskah.py dan check_cerita.py: pemeriksa naskah)
tools/scene-generator/  scenes.py: latar obrolan kucing dan koper ke src/assets/scene; shinkansen3d/: model Shinkansen dan stasiun 3D (three.js) yang dirender jadi gambar tiba-*
```

## Cara kerja

- Keputusan pemilik dicatat di `docs/Keputusan_atum.md` di hari yang sama, termasuk yang belum ada kodenya. Angka uang tidak ditulis di repo karena repo ini publik.
- Satu tugas selesai dulu baru pindah ke tugas berikutnya. Setelah setiap langkah: commit, beri ringkasan singkat dan cara mencobanya, lalu tunggu persetujuan sebelum lanjut.
- `BottomSheet` dan `Modal` memakai elemen `<dialog>` bawaan lewat `useModalDialog`: fokus dan tombol Esc ditangani browser, animasi keluar lewat atribut `data-closing`.

## Keputusan

Semua keputusan rinci ada di `docs/Keputusan_atum.md`. Baca bagian yang menyangkut tugasmu sebelum mengubah kode di area itu:

| Bagian                        | Isinya                                                                                                                             |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1. Belajar dan sesi           | pemutar pelajaran, penyusun sesi, SRS, XP, streak, lompat unit atau tahap, romaji, kombo, tanpa bantuan                            |
| 2. Kurikulum dan konten       | kota dan tahap, generator konten, CURRICULUM_VERSION, kanji, kana, tes penempatan, check:content, tujuan belajar                   |
| 3. Huruf, Kata, dan Ulangan   | tab Huruf, kana, menulis huruf, tab Kata, tab Ulangan, tantangan kilat                                                             |
| 4. Ngobrol, cerita, dan kota  | obrolan kucing, cerita bergambar, cap kota, papan stasiun                                                                          |
| 5. Maskot, kucing, dan kostum | maskot, rig kucing, buat kucing sendiri, aksesori dan toko, tuan rumah tab, CatPile                                                |
| 6. Tampilan dan layar         | identitas, tombol, paw, mizutama, tampilan bersih, tata letak soal, peta, sambutan, Profil, grafik, tipografi, mode gelap, desktop |
| 7. Bahasa                     | bahasa Indonesia dan Inggris, terjemahan konten                                                                                    |
| 8. Suara                      | rekaman Azure, npm run voice, suara pelan, bunyi dan getar, efek suara                                                             |
| 9. Infrastruktur dan akun     | rute, mode demo, admin, artifact, PWA, deploy, Supabase, akun dan sinkron                                                          |
| 10. Pengecualian gerak        | daftar gerak yang boleh lebih panjang dari 250 ms (termasuk goyang kenyal ikon tab dan jari peta)                                  |

Aturan yang berlaku di hampir semua tugas:

- **Tampilan bersih** (Keputusan bagian 6, Tampilan bersih dan Aturan clean look tambahan): teks seminimal mungkin di bahasa Indonesia dan Inggris, gelembung kucing kecil, tombol 3D hanya untuk aksi utama, tombol suara bawaan, tanpa teks bertumpuk atau label patah lebih dari dua baris, jarak lega dari token. Buktikan dengan screenshot 375 x 660 di kedua bahasa.
- **Soal cacat tidak pernah boleh lolos** (Pedoman G44): soal sesi Paw yang tidak melatih materi Paw itu atau 6 Paw sebelumnya (misalnya わたしはがくせいです di Paw 36), soal pilih yang pengecohnya tidak mirip jawaban, dan soal pilih kalimat yang jawabannya satu-satunya pilihan berisi kata kunci soal (pokok kalimat harus sama di semua pilihan). `check:content` harus gagal, tanpa pengecualian; sesi lebih pendek lebih baik daripada diisi soal cacat.
- **Kalimat Paw memakai kanji** (Pedoman G45): mulai Paw 3, kata yang lazim berkanji ditulis kanji dengan furigana untuk kanji yang belum dipelajari; kanji yang sudah diajarkan tidak kembali ditulis kana.
- **Soal rapi dan konsisten** (Pedoman G46): dialog tampil satu kalimat per baris, tanda akhir lengkap, pilihan sebentuk dengan panjang seimbang (maks 1,5x), terjemahan pilihan maks 60 huruf, dan muat tanpa gulir di 375 x 660.
- **Soal isian melatih pola** (Pedoman G47): soal isian (L09) di Paw nomor `dari_paw` ke atas hanya dari baris tabel kurasi `tools/content-generator/pola_isian.json`, menutup bagian pola yang dilatih dengan pengecoh yang membuat kalimat salah. Tabel yang sama dibaca Latihan soal N4 dan N3 (`latsol_pola.py`, hanya baris tak bertanda `arti` atau `paw`), jadi satu baris tidak bisa berbeda di dua tempat. `check:content` (`scripts/check-g47.mjs`) gagal untuk soal isian di luar tabel dan untuk kalimat yang dengan salah satu pilihannya lebih dari dua baris di 360 px; potongan pola yang bukan partikel tidak berbunyi dan tidak butuh klip. Rumpang yang memotong kata berkanji (買っ dari 買って) dibaca dari kalimat utuhnya (`fillDictionary` di `src/domain/fillReading.ts`, dipakai soal isian dan Latihan soal), dan `scripts/check-fill-reading.mjs` gagal kalau furigana potongannya berbeda dari bacaan kalimat utuh.
- **Latihan partikel dari tabel sendiri**: soal di Ulangan > Pola > Latihan partikel hanya dari `tools/content-generator/partikel.py` (jadi `content/partikel.json`). Kalimatnya harus kalimat Paw 1–48 yang bersuara; kalau kalimat Paw diganti, tabel ini ikut disesuaikan. `scripts/check-partikel.mjs` gagal kalau tidak.
- **Pengenalan kata berseling & batas G10 merata** (Pedoman G7 & G10): di pemutar Paw (`pawInterleave.ts`), kartu kata diselingi latihan pengenalan ringan (1–2 kata baru -> soal pengenalan -> 1–2 kata berikutnya -> kartu pola sebelum kalimat pertama); batas G10 (maks 3 kata/kanji baru atau maks 2 jika ada pola baru, termasuk kartu kanji `carrier`) berlaku merata untuk seluruh Paw 1–168 aktif (dan 96 Paw N2 terkunci, `paw-169`–`paw-264`).
- **Konten dibuat generator.** Jangan mengubah JSON di `content/` langsung: ubah spesifikasi di `tools/content-generator/`, jalankan `python3 tools/content-generator/build.py`, `npx prettier --write "content/**/*.json"`, lalu `npm run check:content`. Generator menolak butir yang belum dikenalkan.
- **Teks Jepang di konten berubah** berarti `npm run voice` dijalankan ulang (butuh kunci Azure).
- **Data progres berubah bentuk** berarti periksa `CURRICULUM_VERSION` di `src/domain/progressModel.ts` dan migrasi di `store.ts` serta `supabase/migrations/`.
- **Teks Indonesia di konten berubah** berarti kamus `content/i18n/en.json` ikut diperbarui.
- **Selesai satu langkah**: terbitkan ulang pratinjau ke artifact yang sama (`npm run build:artifact`, lihat bagian Infrastruktur dan akun).
- **Hemat konteks**: jalankan hanya tes e2e yang relevan (`npx playwright test tests/e2e/<berkas> --trace off`), bukan seluruh e2e, kecuali sebelum langkah besar ditutup.
