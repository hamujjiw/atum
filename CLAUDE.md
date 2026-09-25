# atum: aturan proyek

Aplikasi web belajar bahasa Jepang dari nol untuk penutur bahasa Indonesia. Saat ini **Fase 1: mockup interaktif tanpa backend**. Nama produknya atum; dokumen di `docs/` masih memakai nama lama Manabi.

Dokumen acuan (baca bila perlu detail):

- `docs/PRD_Fase1_Mockup_Manabi.md`: apa yang dibangun di Fase 1 dan bagaimana tampilannya.
- `docs/Master_Konsep_Kurikulum_V1_Manabi.md`: konsep produk, kurikulum, jenis latihan.
- `docs/Catatan_Sistem_Fase2_Manabi.md`: **hanya konteks**, supaya kode siap untuk Fase 2. Jangan dikerjakan.
- Desain acuan (layar, eksplorasi, keputusan visual): kanvas claude.ai https://claude.ai/artifact/LERxh78aDdQutcgKFHvtDG

## Perintah

```sh
npm run dev           # server pengembangan, juga bisa dibuka dari HP di jaringan yang sama
npm run build         # typecheck + build produksi
npm run typecheck
npm run lint
npm run format        # rapikan dengan Prettier
npm run format:check
npm run check:content   # periksa struktur soal dan aturan "kenalkan dulu, baru uji"
npm run test:e2e        # tes Playwright di tests/e2e (menjalankan server pengembangan sendiri)
npm run build:artifact  # satu berkas pratinjau di dist-artifact/atum.html untuk artifact claude.ai
npm run voice           # klip suara dari VOICEVOX Engine lokal (port 50021) ke src/assets/voice
```

Sebelum commit, jalankan `typecheck`, `lint`, `format:check`, `check:content`, dan `build`. Jalankan `test:e2e` setelah mengubah alur atau konten.

## Stack

Vite 8, React 19, TypeScript 6 (strict), React Router 8 (`RouterProvider` diimpor dari `react-router/dom`, sisanya dari `react-router`), CSS Modules + design token berupa CSS variables, Plus Jakarta Sans 600, 700, dan 800 lewat `@fontsource/plus-jakarta-sans`. Alias impor `@/` menunjuk ke `src/`.

## Aturan wajib

1. **Tanpa backend di Fase 1.** Jangan pasang Firebase, SDK autentikasi, database, atau layanan eksternal. Semua status pengguna disimulasikan di penyimpanan lokal browser.
2. **Lapisan layanan.** Komponen tidak boleh mengakses `localStorage`, `speechSynthesis`, atau status login secara langsung. Selalu lewat `src/services` (`authService`, `progressService`, `audioService`, `contentService`) dan hook di `src/hooks`. Bentuk data progres mengikuti dokumen Firestore di Catatan Fase 2 Bagian 5, supaya di Fase 2 cukup mengganti implementasinya.
3. **Teks antarmuka** seluruhnya berbahasa Indonesia dan hanya ditulis di `src/strings/id.ts`. Gaya: santai dan hangat, menyapa dengan "kamu", kalimat singkat. Pengecualian: halaman pengembangan di `src/screens/dev`.
4. **Design token.** Warna, jarak, radius, ukuran huruf, dan durasi hanya diambil dari `src/styles/tokens.css`. Jangan menulis kode warna langsung di komponen. Palet: ai (utama), washi (latar), sumi (teks), matcha (benar), err (salah), yama (selesai, emas), beni (streak). Warna tahap diambil dari `--tahap*`, dipilih lewat atribut `data-tahap` (0 beni, 1 ai, 2 asagi, 3 fuji). Teks putih hanya di atas isian yang kontrasnya memenuhi WCAG AA.
5. **Font.** Satu-satunya font untuk teks Latin adalah Plus Jakarta Sans. Ketebalan lewat token: `--font-weight` 600 untuk teks biasa, `--font-weight-strong` 700 untuk tombol dan h3, `--font-weight-heavy` 800 untuk h1 dan h2. Jangan menambah font lain, ketebalan lain, atau monospace. Kana dan kanji memakai font sistem Jepang (`--font-jp`) dan tidak dimuat dari luar.
   **Teks Jepang** selalu diberi `lang="ja"` (pakai komponen `Jp` atau atribut `lang`).
6. **Aksesibilitas.** Area ketuk minimal 44 x 44 px. Tombol ikon wajib punya label bahasa Indonesia. Benar dan salah dibedakan lewat warna, ikon, dan teks. Hormati `prefers-reduced-motion`. Tidak ada teks di bawah 13 px.
7. **Ringan.** Tanpa library UI atau animasi. Animasi cukup CSS, 150 sampai 250 ms. Pengecualian: gerak maskot (napas, kedip, lompat, dan gerak per bagian tubuh), rangkaian perayaan di layar selesai (langkah pendek bergiliran lewat `delay()` di `src/lib/motion.ts`, angka menghitung naik lewat `useCountUp`), dan gerak latar pelan di kepala profil. Semuanya mati di `prefers-reduced-motion`.
8. **Konten** berupa JSON di `content/` dan mengikuti skema PRD Bagian 10. `id` item tidak boleh diubah setelah dipakai. `audioText` ditulis dalam kana.
9. **Tata letak** dirancang mulai dari lebar 360 px. Tidak boleh ada gulir ke samping. Di bawah 1024 px semua layar memakai kolom tengah maksimal 480 px. Mulai 1024 px, tab dan pemutar pelajaran memakai tata letak desktop (lihat Keputusan); layar lain tetap kolom 480 px.
10. **Komentar kode seperlunya.** Tulis komentar hanya untuk hal yang tidak jelas dari kodenya.

## Struktur folder

```
content/              JSON kurikulum: items.json, stages.json, units/, exams/, placement.json, kana.json,
                      glossary.json (petunjuk ketuk untuk partikel dan nama), strokes.json (goresan KanjiVG)
src/app/              App, router, penjaga rute (guards.tsx), TabLayout
src/screens/          layar S01 sampai S16, satu folder per layar; dev/ untuk galeri komponen
src/components/ui/    komponen dasar: Button, IconButton, Card, ChoiceButton, ProgressBar,
                      ProgressRing, BottomSheet, Modal, Skeleton, Icon, Jp, Cat, Paw, Logo
src/assets/cat/rig/   maskot ber-rig: {atum,miko,pungkuk}-{bayi,anak,remaja,muda,dewasa}.svg
src/components/exercises/  L01 sampai L09 (L08 menulis huruf)
src/components/player/     pemutar pelajaran, kartu penjelasan, lembar umpan balik
src/components/app/        bar statistik, bar tab, toast, Segmented/Switch, BarChart, Page.module.css
src/services/         kontrak layanan (types.ts), implementasi local/, pemilihan di index.ts
src/domain/           logika murni tanpa React: SRS, streak, XP, tumbuh kucing, antrean soal, normalisasi, penempatan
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
- Dua jalur belajar. **Belajar** (peta) hanya berisi kata dan kalimat beserta pemakaiannya; tidak ada Tahap 0 di peta. **Kana** (tab) berisi seluruh pembelajaran huruf. Peta mulai dari Tahap 1 (Unit 1 sampai 5, semuanya bisa dimainkan) dan diakhiri Ujian Tahap 1 (`content/exams/tahap-1-ujian.json`). Jalur menuju N5 dibuat 8 tahap dan 56 unit (sekitar 800 kata dan 100 kanji): 1 Langkah Pertama (5), 2 Angka dan Waktu (7), 3 Kegiatan Harian (8), 4 Menjelaskan Sesuatu (8), 5 Sehari di Jepang (7), 6 Bentuk Te (8), 7 Ingin dan Lebih (7), 8 Menuju N5 (6). Tahap 2 sampai 8 tampil "Segera hadir" dengan ringkasan isinya (`summary` di `stages.json`). Rencana 3 tahap di dokumen konsep sudah tidak dipakai karena terlalu padat.
- Kurikulum Tahap 1 dimulai dari kata pendek yang dekat dengan keseharian: Unit 1 Makanan dan Minuman (みず, おちゃ, ごはん, すし, パン, コーヒー, と, 〜をください), Unit 2 Enak! (おいしい, あつい, つめたい, 〜は〜です, 〜ですか, はい/いいえ), Unit 3 Benda di Sekitar (ほん, ペン, かさ, かばん, これ, それ, なん), Unit 4 Aku dan Kamu (わたし, せんせい, がくせい, なまえ, 〜さん, の), Unit 5 Salam. Salam yang panjang sengaja ditaruh di akhir. Angka, harga, dan jam masuk Tahap 2. Daftar item tiap unit ada di `items` pada `stages.json`. Konten dibuat dengan generator di luar repo, jadi ubah JSON dengan hati-hati dan jalankan `check:content`.
- Bantuan romaji: di Belajar, romaji tampil di atas tiap suku kata (`<ruby>`, lewat `HintText` dan `src/domain/ruby.ts`), untuk seluruh kata bila ada satu hurufnya yang belum mencapai level 2 di SRS (dipelajari di tab Kana atau ditandai tes penempatan). Pengaturan: Otomatis, Selalu, atau Sembunyikan. Soal huruf tidak pernah diberi romaji, dan romaji dimatikan selama tes penempatan.
- Tes penempatan adaptif (`src/domain/placement.ts`, `placementKana.ts`), tanpa romaji dan tanpa arti ketuk. Huruf diuji per tingkat (dasar, lanjutan, dakuten, gabungan), 4 soal per tingkat dengan pengecoh huruf yang mirip dan soal baca kata yang rawan salah (っ, huruf kecil, bunyi panjang, dari `readingWords` di `placement.json`). Tingkat berikutnya hanya muncul kalau lulus (3 dari 4); huruf di tingkat yang lulus ditandai dipelajari. Tes kosakata jalan kalau hiragana lulus dua tingkat: 4 soal per unit (pilih kata, arti kalimat, isi partikel, dengar), mulai Unit 2, naik kalau lulus, turun satu kali kalau gagal. Pengguna mulai di unit sesudah unit tertinggi yang lulus.
- Tamu yang membuka pelajaran kedua melihat modal S09 tanpa tombol "Nanti saja". Tombol di modal itu membawa ke S10.
- Pratinjau mockup dipublikasikan sebagai artifact claude.ai dari `dist-artifact/atum.html` (build mode `artifact`: satu berkas, font tertanam, router memori lewat `.env.artifact`). Terbitkan ulang ke artifact yang sama setiap selesai satu langkah.
- Rute: `/mulai` (S01), `/kenalan` (pengenalan dan adopsi kucing), `/onboarding`, `/tes`, `/masuk`, tab `/belajar` `/ulangan` `/kana` `/profil`, lalu `/pengaturan`, `/pelajaran/:id`, `/ulangan-unit/:id`, `/ujian-tahap/:tahap`, `/ulangan/sesi`, `/pelajari-kana/:aksara`, `/latihan-kana/:aksara`, `/tentang`, `/tentang/sumber`, `/tentang/privasi`. `/` mengarahkan sesuai status (belum masuk, belum onboarding, atau beranda).
- Mode demo aktif di `npm run dev`, dengan `?demo=1`, atau `VITE_DEMO=1` (dipakai build artifact). Galeri komponen `/_komponen` hanya ada di `npm run dev` (buka alamatnya langsung) dan tidak tampil di aplikasi pengguna.
- Grafik (tingkat hafalan, XP 7 hari) memakai `BarChart`: satu warna, nilai di ujung batang, tabel tersembunyi untuk pembaca layar.
- Identitas: nama atum, logo paw (tanpa huruf) dengan tulisan atum, ikon aplikasi biru polos dengan paw putih. Bentuk paw ada di `src/components/ui/pawShape.ts` dan dipakai di mana pun paw muncul.
- Tombol gaya D: gradasi tipis, tepi bawah 4 px, huruf biasa, tanpa garis kilap. Gaya yang sama untuk simpul peta dan progress bar.
- Tiga maskot kucing bergaya garis tebal dan badan bulat, dipilih pengguna saat adopsi (`MascotId` di `src/domain/mascot.ts`, disimpan di `UserDoc.mascot`, dibaca lewat `useMascot`): **Atum** abu gelap bergaris, rajin (maskot utama); **Miko** oranye, mager; **Pungkuk** putih bertotol hitam, plenger. Ketiganya cengeng: saat sedih air matanya mengalir deras. 5 bentuk sesuai XP: bayi 0, anak 1.000, remaja 5.500, muda 12.000, dewasa 30.000. Bayi bola bulu berkepala besar dengan jambul, anak bertelinga besar dan kaki mulai terlihat, remaja ramping berkaki panjang dengan ekor tegak, muda lebih berisi dengan bulu dada dan ekor tebal, dewasa gempal berpipi lebar dengan ekor melingkar di depan. Bentuk remaja dipakai untuk tampilan utama (sambutan, kenalan, kartu adopsi). Kucing tidak pernah mengecil. Rumusnya di `src/domain/catGrowth.ts`.
- Peta jejak: tiap unit diawali banner topik, lalu satu paw. Empat jari = empat pelajaran dibaca kiri ke kanan, bantalan = ulangan unit. Setiap jari 3 sesi. Unit 6 sampai 20 menggabungkan Dengar dan Cerita pendek.
- Paw dipakai untuk: logo, simpul peta yang selesai (emas), ikon streak, animasi memuat, dan tanda huruf dikuasai (jari terisi level 2 sampai 5, bantalan di level 6). Jangan dipakai untuk tanda benar atau salah.
- Kucing ber-rig: `src/assets/cat/rig/{maskot}-{bentuk}.svg` berisi bagian tubuh berkelas (`whole`, `tail`, `body`, `arm-l/r`, `head`, `ear-l/r`, `eyes-open`, `eyes-look`, `face-{idle,happy,sad,sleep}`, `brows`, `lids`, `blush`, `tear`, `streams`, `sparks`, `zzz`, `mark`) dan titik putar per bentuk sebagai variabel CSS (`--o-*`, `--arm-up-l/r`) di atribut `style` akar SVG. Ekor dewasa tidak digerakkan. `CatRig` menyisipkannya sebagai SVG inline (id gradien diberi awalan per instans) dan `CatRig.module.css` menggerakkan tiap bagian sesuai `data-mood`: pose berpindah halus, gerak ulang per suasana hati. Gerak diam mengikuti kepribadian lewat `data-cat`: Atum mengangguk semangat dan sesekali mengepalkan tangan sambil berbinar, Miko terkantuk-kantuk dengan zzz, Pungkuk bengong lalu muncul tanda tanya. `face` menampilkan kepala saja (kotak dari `data-face-box`), `animated={false}` mematikan gerak. Rig dibuat generator kucing di luar repo. Halaman tinjauan `/gerak-kucing` hanya ada di mode demo (Pengaturan > Mode demo).
- Alur pengguna baru: `/mulai` → `/kenalan` (4 layar singkat: sapaan, huruf, jejak paw, kucing tumbuh, lalu pilih kucing untuk diadopsi) → `/onboarding`. Pengguna baru mulai dengan kucing bayi, pengguna contoh Qiyala memakai kucing anak.
- Sambutan: tiga kucing berkerumun membentuk segitiga (`CatHuddle`), dua di belakang dan Atum di depan, di atas motif `mizutama`. Label "Gratis sepenuhnya, tanpa langganan" tampil di sambutan dan halaman Tentang.
- Latar biru bermotif memakai kelas global `mizutama` (bintik air besar dan kecil berselang). Motif ombak seigaiha sudah tidak dipakai.
- Tentang dibagi tiga halaman: `/tentang` (apa itu atum, cara belajar, gratis, isi versi), `/tentang/sumber` (tiap karya dengan pembuat, lisensi, dan perubahannya), `/tentang/privasi` (ringkasan, data yang disimpan, hak pengguna, cara menghapus). Versi aplikasi dari `package.json` lewat `__APP_VERSION__`.
- Beranda dibuat ringkas: kartu paket fokus disisipkan di peta setelah unit syaratnya. Bar tab memberi angka ulangan jatuh tempo dan titik di Kana bila belum ada huruf yang dipelajari.
- Pola belajar mengikuti Duolingo: satu sesi berisi 2 sampai 3 hal baru dan sekitar 9 sampai 12 soal. Kata baru yang bisa digambar dikenalkan lewat soal gambar (L04 dengan `layout: "picture"`, judul "Mana yang artinya ...?"). Kata lain dikenalkan lewat "Apa artinya?" dengan label "Kata baru"; kata itu disorot dan artinya langsung terbuka. Kartu kenalan dan kotak petunjuk hanya dipakai di tab Kana. Jawaban salah menampilkan jawaban benar beserta romaji dan artinya. Setiap kata Jepang di soal bisa diketuk untuk melihat arti dan cara bacanya. Kartu penjelasan hanya untuk pola kalimat. Kartu jawaban rata tengah dengan romaji di atas, seperti Duolingo.
- `check:content` menolak soal yang menguji item sebelum dikenalkan (kata dan pola pertama kali lewat L03 atau soal gambar), serta ulangan unit dan ujian tahap yang memakai item baru. L06 punya dua arah: `prompt.id` (susun kalimat Jepang) atau `prompt.jp` (terjemahkan dengan bank kata bahasa Indonesia yang diurutkan abjad, `alternatives` untuk urutan lain yang benar). L09 "Isi bagian yang kosong" memakai `prompt.before` dan `prompt.after`; pengecohnya dari kelas kata lain supaya jawaban bisa ditentukan dari tata bahasa. Ringkasan sesi menyesuaikan hasil: "Nilai sempurna!" bila tanpa salah, label akurasi Luar biasa/Bagus, dan Kilat bila rata-rata di bawah 7 detik per soal. Soal L04 boleh punya `instruction` (judul khusus, misalnya "Pilih kalimat yang pas") dan `prompt.jp` (baris Jepang untuk soal "pilih jawaban yang pas").
- Tab Kana mengikuti tab Karakter Duolingo: "Pelajari huruf" mengenalkan 2 huruf berikutnya sesuai urutan tabel (kartu kenalan, pilih bunyi, dengar lalu pilih, pasangkan, lalu baca kata yang semua hurufnya sudah dikenal). "Latihan" mengulang huruf yang paling lemah. Kedua sesi menaikkan level SRS huruf. Lencana Penakluk Kana diberikan saat semua hiragana dan katakana sudah dipelajari.
- Mode gelap: token gelap ada di `tokens.css`, dipakai lewat `prefers-color-scheme` kecuali `data-theme="light"`, atau lewat `data-theme="dark"`. Pengaturan Tampilan (Ikuti HP, Terang, Gelap) disimpan di `settings.theme` dan diterapkan `useTheme` di `AppShell`. Komponen hanya memakai token peran (`--color-*`), bukan palet mentah, supaya ikut berganti. Untuk warna tipis dan teks di atasnya pakai `-soft` dan `-strong`/`-text`; isian tombol pakai `-fill`/`-strong` yang tetap gelap.
- Setiap sesi pelajaran, ulangan unit, dan ujian tahap diakhiri bagian "Tanpa bantuan": soal bertanda `bare: true` dikumpulkan di akhir, tampil tanpa romaji, tanpa arti ketuk, dan tanpa suara (lewat `AidContext`), didahului layar penanda. Di sesi pelajaran, generator memindahkan 2 soal latihan terakhir (L03, L04, L09, atau L06 terjemahan) yang bukan perkenalan ke ujung. `check:content` memastikan soal itu ada di akhir, tidak bergantung pada suara, dan tiap sesi pelajaran punya minimal 2.
- Tab Ulangan: kartu ulangan jatuh tempo (SRS), lalu "Latihan pilihan" (Kata lemah, Latihan dengar, Tanpa bantuan, Pasangkan cepat) lewat `/ulangan/sesi?jenis=weak|listen|bare|pairs`, lalu daftar "Kosakata kamu" (dengar, saring, tanda paw sesuai level) dan grafik tingkat hafalan. Soal latihan dibuat di `src/domain/practice.ts`.
- Kana: kartu huruf baru menjelaskan hubungannya (か + ゛ = が, き + ゃ = きゃ, pasangan hiragana untuk katakana). Sesi Kana memakai pengecoh dari huruf yang bentuknya mirip (`src/domain/confusable.ts`) dan soal "Susun hurufnya" (L06 dengan `kana: true`, ubin huruf tanpa romaji) dari kata yang semua hurufnya sudah dikenal.
- Tujuan belajar (`src/domain/focus.ts`) berpengaruh: target harian yang disarankan (kerja dan studi Serius, budaya Normal, penasaran Santai), perkiraan bulan sampai N5 di tiap pilihan target, dan paket fokus per tujuan (Budaya Pop, Di Tempat Kerja, Di Sekolah, Jalan-jalan) di `focus` pada `stages.json` dan `content/units/fokus-*.json`. Paket terbuka setelah Unit 2, tampil sebagai kartu di Beranda, dan tujuan bisa diganti di Pengaturan.
- Profil: label tujuan dan target, kartu "Perjalanan ke N5" (tahap, unit, kata, huruf, perkiraan bulan selesai sesuai target), statistik (streak, XP, pelajaran, dikuasai, kata, akurasi), kalender belajar lima minggu, pertumbuhan kucing, XP 7 hari, dan lencana. Hitungannya di `src/domain/journey.ts`.
- Menulis huruf (L08, `TraceExercise`): pengguna menggores huruf mengikuti urutan goresan KanjiVG di `content/strokes.json` (CC BY-SA 3.0, kredit di Pengaturan > Tentang). Goresan diterima kalau titik awal dan akhir tepat dan jalurnya mengikuti garis. Mode dipandu menampilkan titik awal dan garis putus-putus; mode dari ingatan memunculkan petunjuk setelah dua kali meleset. Selalu ada tombol lewati. Sesi Kana memakai menulis dipandu untuk huruf baru dan menulis dari ingatan di Latihan, lalu diakhiri tiga soal tanpa bantuan.
- Suara pelan: kecepatan 0,5 dan jeda "、" per suku kata untuk kata pendek atau per kata untuk kalimat (`src/domain/slowSpeech.ts`), dengan partikel ditulis sesuai bunyinya supaya tidak terbaca "ha".
- Desktop (≥1024 px, dipilih dari opsi B di kanvas): menu kiri (`DesktopNav`), kolom tengah 560 px, dan panel kanan (`DesktopRail`: statistik, target harian, ulangan, kucing). Di Profil panel kanan tidak menampilkan kartu kucing dan ajakan buat akun karena sudah ada di halaman itu. Bar tab dan bar statistik HP disembunyikan. Pemutar pelajaran memakai kolom 680 px dengan bar bawah selebar layar dan tombol di kanan. Rute yang melebar ada di `src/app/desktopLayout.ts`.
- Deploy: situs statis dari `dist/`. `vercel.json` mengarahkan semua rute ke `index.html`.
- Umpan balik lewat `audioService.cue(kind)`: bunyi pendek (Web Audio, pengaturan Efek suara) dan getar (Vibration API, pengaturan Getaran). Jenis: `correct`, `wrong`, `tap`, `done`, `celebrate` (nilai sempurna, lulus unit, kucing tumbuh, kucing dielus 5 kali). Getar hanya jalan di browser yang mendukung (Android); iPhone Safari tidak punya Vibration API, jadi pengaturan menampilkan catatan. Bunyi saat layar muncul lewat `useCueOnMount`.
- Kepala profil hidup (`ProfileHero`): latar mizutama bergeser pelan, kata dan huruf yang sudah dipelajari melayang, gelembung sapaan Jepang sesuai waktu (pagi, siang, malam, tidur) bergantian dengan ajakan なでて, dan kucing bisa diketuk untuk dielus (senang, hati melayang, 5 ketukan cepat = bersorak). Malam hari kucing tidur.
- Suara: klip rekaman VOICEVOX dibuat `npm run voice` (`scripts/voice/texts.mjs` mengumpulkan semua teks Jepang di `content/` beserta versi pelan untuk `audioText`, `scripts/voice/synth.mjs` memanggil VOICEVOX Engine, menyamakan kerasnya, lalu menyimpan MP3 dalam satu paket `src/assets/voice/voice.bin` dengan `index.json`). Kunci klip dari `voiceKey` di `src/domain/voice.ts`. `audioService` memutar klip lewat Web Audio dengan gain dan kompresor supaya lebih keras; paket diunduh setelah ketukan pertama. Suara yang dipakai **冥鳴ひまり (ノーマル)** karena syaratnya membolehkan pemakaian komersial dengan kredit; No.7 tidak dipakai karena hanya non-komersial. Setiap teks diputar sekali, jangan diulang atau ditumpuk. Huruf tunggal dipanjangkan saat klip dibuat. Teks tanpa klip dibacakan `speechSynthesis` (suara jaringan, natural, dan enhanced diutamakan), dan `check:content` memberi peringatan bila ada teks tanpa klip. Kredit "VOICEVOX:nama" tampil otomatis di halaman Sumber, syarat suaranya disimpan di `scripts/voice/policy.md`. Setelah mengubah teks Jepang di konten, jalankan ulang `npm run voice`.
- Efek suara: nada segitiga ditambah oktaf atas, tidak saling menumpuk, dan puncak tiap nada sama (sedikit disesuaikan menurut tinggi nada) supaya semua jenis bunyi sama keras tanpa kompresor. Nada di bawah sekitar 300 Hz dihindari karena hilang di speaker HP. Getar memakai durasi lebih panjang karena Vibration API tidak bisa mengatur kekuatan.
