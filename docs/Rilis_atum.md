# Catatan rilis atum

Ringkasan perubahan yang bisa dicoba pengguna, per calon deploy. Bagian terbaru di atas.

## Rilis 20 November 2026 (sesudah `d0bd5e8`, sampai `55bf1e2`)

Dirilis oleh pilot (deployment `dpl_2sD5YvRjTvcHJG1Ujf1yWxPM571j`, commit `55bf1e2`). Berisi lima perubahan sesudah deploy `d0bd5e8`.

### Yang baru untuk pengguna

- **Koban dari pencapaian** (`55bf1e2`). Koban tidak lagi sama dengan XP: didapat dari sesi dan paw baru, huruf baru, target harian, dan Ulangan jatuh tempo (batas 15 per hari), serta pencapaian (ulangan unit, ujian tahap, tiket kota, surat, cerita, obrolan, kana, minggu aktif) tanpa batas harian. Saldo lama dipertahankan persis. Layar jari paw selesai menampilkan koban berputar yang terbang ke bilah harian, Toko menampilkan "Hari ini: N dari 15 koban harian", dan pengguna lama melihat kartu pemberitahuan sekali. `CLOSET_VERSION` 4, tanpa migrasi skema Supabase.
- **Huruf baru di awal sesi** (`2949e6f`, dan hotfix sebelumnya). Soal huruf baru selalu di awal sesi; sesi `f-u6` disusun ulang agar tidak melanggar batas kalimat.
- **Panah gelembung arti ketuk** (`43aa4c4`) menyatu dengan gelembung dan menunjuk pusat kata.
- **Furigana surat** (`c52890c`) tepat di atas kanjinya.
- **Hotfix pengenalan** (`20f013e`): migrasi Fukuoka tidak lagi memicu ajakan ngobrol, kartu pengenalan selalu tampil, dan penyusun sesi tidak memindahkan pengenalan.

### Pemeriksaan sebelum deploy

- **Rilis koban hanya lewat gerbang minimum atas perintah pemilik.** Lulus: typecheck, lint, format:check, check:content, build, dan e2e domain (saldo sama sesudah migrasi), cloud, costume, koban, migrate, migrasi, city, flows (32), desktop, map, letters, lang, english, screens, sessionLimits, transition, fukuoka-hotfix, introOrder, dan popover-arrow, tanpa gagal.
- **Sapuan tata letak belum diulang** sesudah koban: `reading-fit`, `layout-scale`, `furigana-*`, `peta-cando`, `desktop-center`, dan `bank-gap` tidak dijalankan di basis akhir. Layar jari selesai dan ringkasan koban diuji muat tanpa gulir di 360 x 640 sampai 430 x 932 oleh `koban.spec.ts`.

## Rilis Fukuoka baru, 20 November 2026 (deploy `d0bd5e8`)

Sudah di-deploy ke production atas izin pemilik: deployment `dpl_2DKpUJNjzLhaMahXMBa9urWGHsMA`, commit `d0bd5e8`, atumu.vercel.app, status READY. Deploy production sebelumnya `e3e40d4` (14 November 2026).

### Yang baru untuk pengguna

- **Fukuoka baru, 16 unit** (`f-u1` sampai `f-u16`) dengan suara lengkap, obrolan, dan cerita bergambar.
- **Pindah soal tanpa kedip.** Soal lama memudar sampai habis sebelum soal berikutnya masuk, dan chip "Kata baru" tidak lenyap lebih dulu. Layout shift saat pindah soal 0 di iPhone 12, Pixel 5, dan 360 x 640.
- **Adegan penanda** (soal diulang, tanpa bantuan): teks yang diketik tidak lagi melebarkan gelembung dan menggeser isi.
- **Angka pintasan 1 sampai 9 tidak lagi tampil di kartu pilihan** (desktop). Tombol angkanya tetap berfungsi, dan pembaca layar mendapat `aria-keyshortcuts`.

### Pemeriksaan sebelum deploy

- Seluruh e2e lulus dengan 0 gagal (dijalankan per kelompok berkas); typecheck, lint, format:check, dan build lulus. Tes baru `tests/e2e/transition.spec.ts` menjaga transisi antarsoal.
- Belum tercakup tes transisi: soal pasangkan, soal isian (hanya ada di tes tanpa umpan balik), dan kartu penjelasan.

## Calon rilis November 2026 (sesudah deploy `723b8ec`)

Belum di-deploy. Berisi 80 commit sesudah deploy production terakhir (`723b8ec`, "Belajar tidak berkedip lagi, animasi pembuka atum"). Pemilik memutuskan deploy.

### Yang baru untuk pengguna

- **Kostum satu set dan Toko.** Aksesori dan puzzle keping diganti 16 set utuh (topi dan baju berlengan yang ikut bergerak): 6 Biasa (150 koban), 6 Spesial (300), 3 Langka (600), dan Samurai eksklusif sebagai hadiah tes awal. Semua set digambar final dengan gaya yang sama, masing-masing punya topi, potongan baju, dan motif khas yang terbaca di petak 96 px, dan lolos pemeriksaan sambungan per frame. Lemari punya tab Punyaku dan Toko; di Toko set bisa dicoba dulu di panggung sebelum dibeli.
- **Ikon Toko** (kedai beratap biru dengan noren) di bar atas (HP) dan panel kanan serta menu samping (desktop), dengan angka koban, titik merah, dan pantulan sekali saat koban pertama kali cukup untuk set termurah.
- **Surat (Tegami).** 15 surat dari teman kucing yang terbuka sambil belajar: amplop di peta, pembaca surat dengan arti per kata (bisa disimpan), soal paham, balasan, XP selesai pertama, dan tombol Dengarkan dengan suara pengirim per kalimat. Surat bisa dibaca ulang dari kartu Surat di Profil.
- **Pilihan kucing baru.** Penampilan kucing buatan sendiri memakai pilihan warna dan corak umum yang lebih lengkap (berdasarkan riset). Kucing tidak tumbuh lagi: semua kucing berbentuk remaja, lengan di samping badan.
- **Perbaikan bug HP.** Kana tidak patah baris, suara tanpa jeda, popover paw tidak terpotong, satu ketukan cukup, dan ikon tab bergoyang kenyal.
- **Tata letak dan tipografi.** Skala tipografi baru yang seragam, judul dan tombol rata tengah, bar atas dan kepala kartu dirapikan, tab Profil tanpa lingkaran dengan wajah kucing yang bereaksi.
- **Bar tab.** Ikon ilustrasi mini berwarna lembut tanpa tulisan di HP, 38 px dengan tinggi tab 62 px.
- **Desktop.** Layar satu langkah (soal, ringkasan, onboarding) jadi satu blok di tengah dengan tombol tepat di bawah pilihan; adegan tiba dan klip tiba setinggi layar dengan panel di sampingnya.
- **Kartu kota.** Daftar kota berupa plang stasiun yang bisa dibuka-tutup; kota yang tertutup hanya plang dengan chip, kota yang terbuka menampilkan progres, tiga tujuan, dan tombol Masuk.
- **Bacaan tanpa lubang.** Furigana dan bacaan dipasang per kata utuh, jadi tidak ada kanji yang tertinggal tanpa bacaan.
- **Siluet Okayama** di plang stasiun: kastel gagak, Kōrakuen, dan Sungai Asahi. Cerita bergambar Okayama ikut ditambah (8 cerita).
- **Onboarding**: kartu fitur kucing kini menjelaskan bahwa kucing buatanmu menemani belajar dan bisa didandani set dari Toko.

### Perlu sebelum deploy

- Terapkan migrasi Supabase `20261112120000_toko_kostum.sql` (kolom `profiles.closet`), kalau belum.
- Data lemari lokal dimigrasi otomatis ke versi 3 (`CLOSET_VERSION`) saat aplikasi dibuka; saldo koban tidak turun. `CURRICULUM_VERSION` tetap 9, jadi progres pelajaran tidak diulang.
- Klip suara surat sudah ada di `src/assets/voice`; tidak perlu `npm run voice`.
