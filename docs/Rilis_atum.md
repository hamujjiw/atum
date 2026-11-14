# Catatan rilis atum

Ringkasan perubahan yang bisa dicoba pengguna, per calon deploy. Bagian terbaru di atas.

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
