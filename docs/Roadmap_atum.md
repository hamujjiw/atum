# Roadmap atum

Disusun 25 Oktober 2026 dari diskusi perencanaan. Dokumen hidup: coret, ubah, dan tandai yang sudah selesai.

## Arah besar

atum diseriusi, bukan lagi proyek portofolio:

- Domain dan hosting yang proper.
- Kurikulum yang jelas dan berkualitas: tingkat dasar mengikuti Minna no Nihongo, lalu kurikulum tematik atum sampai tingkat lanjut.
- Rilis di App Store dan Play Store.
- Pemasukan bertahap yang adil: nilai dulu, baru bayar.

## Urutan prioritas

Prinsip pengurutan: (1) yang melindungi pengguna sekarang dan murah dikerjakan duluan, (2) **ukur nilai** sebelum membangun besar, (3) kualitas kurikulum sebelum jumlah, (4) uang paling akhir.

| Prioritas | Kapan | Isi | Alasan |
| --- | --- | --- | --- |
| **P0** | Minggu ini dan depan | Domain dan Cloudflare, login Google atas nama atum, email dan SMTP, **lupa kata sandi**, amankan nama media sosial, **ukur retensi** | Pengguna sudah berdatangan; login dan email harus andal, dan angka nilai harus mulai terkumpul sekarang. |
| **P1** | Sekitar 1 bulan | Konteks sehari-hari Kota 1, kanji keluar dari beta, desain kota, struktur Kota, *can-do* untuk Kota 1, cari peninjau, tinjau Kota 1 | Fondasi untuk semua kota berikutnya; kualitas Kota 1 menentukan apakah orang bertahan. |
| **P2** | Sekitar 1–3 bulan | Kota 2 (Shokyu II) tahap demi tahap, kerangka kurikulum Kota 3+, aplikasi mobile | Menamatkan tingkat dasar adalah janji besar pertama; mobile membuka jalur pengguna baru. |
| **P3** | Setelah sinyal nilai kuat | Feed Atum dan kostum eksklusif, tiket kota, atum Pass, akun konten otomatis, Kota 3+ | Uang dan konten besar hanya setelah terbukti orang bertahan dan terbantu. |

Hal kecil yang bisa diselipkan kapan saja: cache `/assets/`, kompres suara, backup terjadwal, furigana terpotong di tombol pilihan.

## Keputusan yang sudah diambil

| Topik | Keputusan |
| --- | --- |
| Pengganti kata "dunia" | **Kota**. Setiap kota adalah satu tingkat atau tema yang dijelajahi kucingmu. |
| Nama kota | **9 kota sungguhan mengikuti jalur Shinkansen** dari barat ke Tokyo: Fukuoka, Hiroshima, Okayama, Kobe, Osaka, Kyoto, Nagoya, Yokohama, Tokyo. Kota besar baru di pertengahan, Tokyo jadi tujuan akhir. Tiap tiket membawa kucingmu ke stasiun berikutnya. |
| Pindah kota | Lewat tes yang **tidak mudah** ("tiket kereta"), atau dengan menamatkan kota sebelumnya. |
| Kanji dan kata | Ikut terbagi per kota (tab Huruf dan tab Kata punya bagian per kota). |
| Urutan kerja | Kanji keluar dari beta dulu, baru Kota 2 (Kota 2 butuh jauh lebih banyak kanji). |
| Inti belajar | Tetap **gratis** sampai nilainya terbukti, termasuk saat rilis mobile. |
| Pemasukan pertama | **Feed Atum** (dukungan berbayar dengan balasan kosmetik) dan kostum eksklusif. Pelajaran tidak dikunci. |
| Model berikutnya | **Tiket kota** (bayar sekali per kota) setelah Kota 2 selesai dan angka retensi bagus. Lalu **atum Pass** (semua kota terbuka selama pass aktif, plus fasilitas) setelah ada beberapa kota dan nilainya terbukti. |
| Desain kota | Satu sistem untuk semua kota: papan nama stasiun, siluet kota, cap stasiun, tiket Shinkansen, ciri khas kota. Identitas kota lewat ilustrasi, bukan warna; warna tahap tetap. |
| Kurikulum | Kota 1–2 mengikuti **Minna no Nihongo Shokyu** (sekitar A1–A2). Kota 3 dan seterusnya memakai **kurikulum tematik atum** (sekitar B1–B2), dengan Chukyu sebagai acuan urutan pola Kota 3–4. Target total sekitar 145–175 paw di 9 kota. |
| Konteks kalimat | Pola tetap mengikuti urutan MNN, tapi kosakata dan situasinya dari **kehidupan sehari-hari manusia di mana pun** (salam, makan dan minum, barang, tempat umum, harga, waktu, keluarga, perasaan), bukan khas tinggal di Jepang (sekolah, kantor, profesi) dan bukan khas turis. Kata seperti 学生 dan 先生 tetap ada tapi tidak jadi pusat pelajaran awal. |
| Tujuan pengguna | Kota tidak dipecah per tujuan. Tujuan hanya mengubah saran, target harian, dan urutan kartu; tidak ada migrasi progres saat tujuan diganti. Paket fokus (termasuk Siap Liburan dan Kosakata Kelas) terbuka sejak awal untuk semua orang. |
| Kesinambungan antarkota | Bentuk sesi, jenis soal, kartu pola, peta, dan obrolan sama di semua kota. Setiap unit punya satu *can-do*, termasuk Kota 1–2. |
| Klaim ke publik | Tidak menjanjikan lulus JLPT atau JFT. Nama Minna no Nihongo bukan judul iklan. |
| Hosting | **Cloudflare Pages** untuk situs dan **R2** untuk paket suara. Supabase tetap untuk akun dan progres (D1 baru dipertimbangkan kalau Supabase sesak). |
| Domain | **atum.pet** dibeli di Cloudflare Registrar (US$20,20 per tahun, perpanjangan otomatis). Pengguna dipindah sekali, langsung dari `atumu.vercel.app` ke atum.pet, tanpa singgah di `.pages.dev`. |
| Biaya rutin web | Hanya domain, selama inti belajar gratis. |
| Email | Tiga alamat: `noreply@` (sistem), `dukungan@` (pengguna), `halo@` (umum). Satu kotak masuk dulu. |
| Akun konten otomatis | Dijalankan setelah atum matang (sekitar rilis mobile), bukan sekarang. |

## Keputusan yang masih terbuka

1. **Tampilan kota di peta:** peta terpisah dengan tombol pindah kota, atau bersambung?
2. **Ukuran unit:** tetap pola sekarang (25 bab jadi 16 paw) atau **1 bab = 1 paw** supaya cocok dengan bab di kelas? Kalau 1 bab = 1 paw, apakah Kota 1 ikut disusun ulang (progres direset) atau mulai dari Kota 2 saja?
3. **Kucing setelah Lv 33** (bentuk dewasa mentok): bentuk keenam, aksesori, atau "prestise"?
4. **Tes penempatan:** boleh langsung menempatkan pengguna di Kota 2?
5. **Harga** Feed Atum dan tiket kota (angka di bawah masih contoh).

## Mengukur nilai atum

Jumlah yang sedang online tidak cukup untuk menilai nilai, karena sangat bergantung pada jumlah pengguna dan jam. Yang dipakai:

| Angka | Arti | Sinyal kuat (perkiraan kasar untuk aplikasi belajar) |
| --- | --- | --- |
| Retensi hari ke-1 | Dari yang membuat akun, berapa yang belajar lagi besoknya | 30–40% atau lebih |
| Retensi hari ke-7 | Berapa yang masih belajar seminggu kemudian | 15–20% atau lebih |
| Retensi hari ke-30 | Berapa yang masih belajar sebulan kemudian | 8–10% atau lebih |
| Pengguna harian dibagi bulanan | Seberapa jadi kebiasaan | 20% atau lebih |
| Pengunjung dari luar lingkaranmu | Rujukan, pencarian, atau tautan yang bukan dari kamu | Terus naik tanpa kamu promosikan |
| Tes "kecewa" | "Seberapa kecewa kalau atum tidak ada?" | 40% atau lebih menjawab "sangat kecewa" |

- [ ] Halaman atau kueri admin dari data Supabase: akun baru per hari, retensi hari ke-1/7/30, unit tempat orang berhenti (Vercel atau Cloudflare Analytics tidak bisa menghitung retensi).
- [ ] Survei singkat ke pengguna (termasuk tes "kecewa" dan "mau bayar berapa").

## Perkiraan isi sampai tamat

| Kota | Isi | Tingkat (perkiraan) | Paw |
| --- | --- | --- | --- |
| 1 · Fukuoka | Minna no Nihongo Shokyu I (bab 1–25): perkenalan, langkah pertama, tiba di Jepang | A1 | 16 (sudah jadi) |
| 2 · Hiroshima | Minna no Nihongo Shokyu II (bab 26–50): menamatkan tingkat dasar | A2 | 16–20 |
| 3 · Okayama | Kurikulum atum, urutan pola mengacu Chukyu: hidup sehari-hari I | B1 | sekitar 16–20 |
| 4 · Kobe | Kurikulum atum, urutan pola mengacu Chukyu: hidup sehari-hari II | B1 | sekitar 16–20 |
| 5 · Osaka | Dunia kerja I: toko, pelanggan, dagang | B1–B2 | sekitar 16–20 |
| 6 · Kyoto | Dunia kerja II: formal dan keigo | B2 | sekitar 16–20 |
| 7 · Nagoya | Kerja profesional dan industri | B2 | sekitar 16–20 |
| 8 · Yokohama | Opini dan topik luas: berita dan budaya | B2 | sekitar 16–20 |
| 9 · Tokyo | Kota terakhir, semua topik | B2 | sekitar 16–20 |
| **Total** |  |  | **sekitar 145–175 paw, 1.750–2.100 sesi** |

Ditambah jalur sampingan yang bisa dimainkan terus: latihan harian tanpa batas (seperti *Daily Refresh*), Kanji dan Kata per kota, cerita atau bacaan per kota, dan lebih banyak obrolan kucing.

Di materi promosi, tonjolkan jumlah pelajaran atau sesi, bukan jumlah paw. Satu paw atum (12 sesi) jauh lebih besar dari satu unit Duolingo, tapi isi Duolingo tetap jauh lebih banyak; jangan membandingkan dengan satuan aplikasi lain.

---

## P0: Infrastruktur, identitas, dan keamanan

**Hosting dan domain**

- [ ] Beli **atum.pet** di Cloudflare Registrar dengan data pemilik asli (WHOIS privacy otomatis), perpanjangan otomatis menyala.
- [ ] Sambungkan repo ke **Cloudflare Pages**, isi variabel `VITE_SUPABASE_*` dan `VITE_GOOGLE_CLIENT_ID`, tes dulu di alamat `.pages.dev` (login Google, sinkron, suara). Selama tes, alamat `.pages.dev` ditambahkan sementara ke Supabase dan Google OAuth.
- [ ] Pasang atum.pet di Pages.
- [ ] Supabase: Site URL `https://atum.pet`, tambah `https://atum.pet/**` di Redirect URLs (alamat lama tetap selama peralihan).
- [ ] Ganti Vercel Web Analytics dengan Cloudflare Web Analytics, perbarui halaman Privasi.
- [ ] Cache permanen untuk berkas `/assets/` (nama berkas sudah memuat sidik isi).
- [ ] Pindahkan paket suara ke **R2** di `suara.atum.pet` (bandwidth keluar gratis). Sebelum itu, paket tetap ikut di Pages (tiap berkas di bawah 25 MB).
- [ ] Kompres ulang paket suara dengan bitrate lebih rendah (`npm run voice`), cek dengan telinga.
- [ ] Backup terjadwal tabel Supabase (mis. GitHub Actions), karena paket gratis tanpa backup otomatis.
- [ ] Alihkan `atumu.vercel.app` ke atum.pet setelah semuanya jalan, lalu hapus alamat lama dari Supabase dan Google OAuth setelah masa peralihan.
- [ ] Perbarui `CLAUDE.md` (deploy, analytics, Supabase) dan alamat di video promo.

Catatan: tamu hanya bisa sampai tes penempatan dan satu pelajaran gratis, jadi yang hilang saat pindah alamat sedikit. Pengguna berakun cukup login ulang; pengaturan per perangkat (bahasa, tema, suara, furigana) kembali ke bawaan.

**Login Google atas nama atum** (sekarang halaman Google masih menampilkan `izppmdbtoqopmocrkvfv.supabase.co`)

- [ ] Google Cloud OAuth client: JavaScript origin `https://atum.pet`, redirect `https://atum.pet/masuk/lanjut`.
- [ ] Consent screen: nama **atum**, logo paw, tautan beranda dan Privasi, authorized domain `atum.pet`, email dukungan `dukungan@atum.pet`. Ajukan verifikasi brand supaya logo tampil.
- [ ] Supabase › Authentication › Providers › Google: Client ID terdaftar (dan di Authorized Client IDs kalau ada), supaya token langsung dari Google diterima.
- [ ] Isi `VITE_GOOGLE_CLIENT_ID` di Cloudflare Pages. Jalur langsungnya sudah ada di `src/services/supabase/google.ts`.

**Email**

- [ ] **Cloudflare Email Routing**: `halo@`, `dukungan@` diteruskan ke Gmail (gratis).
- [ ] Mengirim sebagai @atum.pet: Zoho Mail gratis, atau Gmail "Kirim sebagai" lewat SMTP gratis (Brevo atau Resend). Google Workspace (sekitar US$7 per bulan) belum perlu.
- [ ] **SMTP sendiri di Supabase** (mis. Resend) dengan pengirim `noreply@atum.pet`. Pengirim bawaan Supabase dibatasi beberapa email per jam dan tidak atas nama atum. Sekalian tulis ulang isi email dengan gaya atum.

Kegunaan email:

- Otomatis (`noreply@`): konfirmasi akun (sudah ada), **lupa kata sandi (belum ada, penting sebelum ramai)**, ganti alamat email, konfirmasi hapus akun, bukti pembayaran di web, pengingat belajar (bisa dimatikan), pengumuman penting (promosi wajib bisa berhenti langganan).
- Bisnis (`dukungan@`, `halo@`): bantuan pengguna (wajib dicantumkan di App Store, Play Store, Google OAuth, dan Privasi); akun layanan (Apple, Google Play, Cloudflare, Supabase, RevenueCat, payment gateway, media sosial); kerja sama (LPK, kursus, kampus, kreator, media); legal dan administrasi (PSE, merek, pajak); masukan pengguna dan laporan kesalahan konten.

**Media sosial**

- [ ] Amankan satu nama yang sama di Instagram, TikTok, YouTube, X atau Threads, dan halaman Facebook (perlu untuk iklan Meta), mis. `@atum.pet`, `@atumapp`, atau `@atum.nihongo`. Akun boleh kosong dulu.
- [ ] Daftar memakai `halo@atum.pet`, bukan email pribadi. 2FA menyala di semua akun.
- [ ] Profil seragam: logo paw di atas biru, bio singkat gaya atum, tautan ke atum.pet.

**Keamanan**

- [x] RLS per pengguna di `profiles`, `progress`, `srs`; tabel `admins` tanpa izin tulis; tidak ada kunci rahasia di repo (dicek 25 Oktober 2026).
- [ ] Aktifkan perlindungan kata sandi bocor (HaveIBeenPwned) di Supabase › Authentication, kalau tersedia di paketnya; kalau tidak, pastikan panjang minimal kata sandi wajar.
- [ ] Peringatan `delete_account` dari pemeriksa Supabase memang disengaja (hanya menghapus akun pemanggil).

**Akun**

- [ ] **Lupa kata sandi**: tautan atur ulang lewat email (belum ada di aplikasi).

## P1: Kanji keluar dari beta

- [ ] K1. Data goresan KanjiVG untuk 75 kanji yang ada.
- [ ] K2. Menulis kanji (L08): penilaian lebih longgar untuk goresan banyak, mode dipandu dan dari ingatan.
- [ ] K3. Suara bacaan lewat kata contoh (mis. 学 lewat がっこう), supaya kanji tidak bisu.
- [ ] K4. Soal baru: pilih bacaan dalam kalimat, susun kata dari kanji, pasangkan kanji dan bacaan.
- [ ] K5. Furigana disembunyikan untuk kanji yang sudah dikuasai (seperti romaji).
- [ ] K6. Lepas label BETA setelah dites.

## P1: Konteks sehari-hari di Kota 1

Pelajaran awal sekarang terlalu "lokal Jepang" (pelajar, guru, karyawan, bank, universitas): berat untuk yang belajar demi liburan atau budaya. Seperti orang asing belajar bahasa Indonesia mulai dari "halo", "ini berapa?", "toilet di mana?", bukan "murid" dan "karyawan".

| Bab MNN | Pola | Sekarang | Konteks sehari-hari |
| --- | --- | --- | --- |
| 1 | N は N です | Saya karyawan | Saya Rina. Saya orang Indonesia. Ini teman saya. |
| 2 | これ・それ・あれ | Ini buku, itu kamus | Ini air. Itu HP saya. Payung ini punya siapa? |
| 3 | ここ・どこ・いくら | Kantor di mana? | Toilet di mana? Pintu keluar di sana. Kopi ini berapa? |
| 4 | 何時・〜ます | Jam kerja bank | Sekarang jam berapa? Saya bangun jam 6. Toko tutup jam 9. |
| 5 | 〜へ行きます | Pergi ke perusahaan | Pergi ke pasar, ke rumah teman, naik bus |
| 6 | 〜を食べます | – | Makan nasi, minum teh, nonton film |

- [ ] Dokumen **revisi konteks Kota 1**: per unit, pola tetap, kosakata dan contoh sehari-hari. Disetujui dulu sebelum konten diubah.
- [ ] Kosakata awal: salam, makanan dan minuman, barang sehari-hari (HP, dompet, kunci, tas), tempat umum (rumah, toko, toilet, stasiun), angka dan harga, waktu, keluarga, perasaan.
- [ ] Pekerjaan (bank, insinyur, pegawai, dan lain-lain) digeser ke unit lebih lanjut atau ke paket fokus **Kosakata Kelas** untuk pelajar kursus.
- [ ] Perbarui spesifikasi generator (`mnn1/`), terjemahan Inggris, obrolan kucing, lalu `check:content` dan `npm run voice`.
- [ ] **Migrasi aman**: id pelajaran dan unit dipertahankan semampunya; kata yang sudah dihafal tetap tersimpan, kata baru masuk sebagai butir baru. Kalau reset tidak terhindarkan, cukup sekali, dengan pemberitahuan, dan dirilis **bersamaan** dengan struktur Kota (Kota 1 resmi jadi Fukuoka) supaya pengguna hanya mengalami satu perubahan besar.
- [ ] Kota 2 dan seterusnya langsung ditulis dengan gaya konteks ini.
- [ ] Paket fokus terbuka sejak awal: **Siap Liburan** (frasa siap pakai di bandara, hotel, konbini, kereta, restoran, tanya jalan, darurat), **Kenal Budaya** (salam, ungkapan anime, makanan, etika), **Kosakata Kelas**, Di Tempat Kerja, Di Sekolah. Tujuan di onboarding hanya menentukan mana yang disarankan.

## P1: Desain kota

Satu sistem yang sama untuk semua kota; yang berbeda hanya isinya.

- [ ] **Papan nama stasiun** (ekimeihyō): nama kota dalam kanji besar, hiragana dan romaji, stasiun sebelum dan sesudahnya. Dipakai di kartu pilih kota, kepala peta, dan akhir animasi pembuka; sekaligus pelajaran membaca nama kota.
- [ ] **Siluet kota**: garis cakrawala dengan ikon khas (menara Fukuoka dan yatai, torii Miyajima, Kastel Okayama, pelabuhan Kobe, Dotonbori, pagoda Kyoto, Kastel Nagoya, kincir Yokohama, menara Tokyo), gaya sama dengan latar obrolan. Di kepala peta dan latar animasi pembuka.
- [ ] **Cap stasiun** (eki stamp): satu cap per kota, didapat saat tiba dan saat tamat, dikumpulkan di "buku cap" di Profil.
- [ ] **Tiket Shinkansen** dari kota asal ke kota tujuan, muncul saat lulus tes tiket.
- [ ] **Ciri khas kota** di kostum, makanan Feed Atum, dan latar obrolan (mis. yatai dan mentaiko di Fukuoka, momiji manju di Hiroshima, Momotaro dan kibi dango di Okayama, takoyaki di Osaka).
- [ ] **Warna**: identitas kota lewat ilustrasi, papan stasiun, dan cap; warna tahap (`data-tahap`) tetap. Kota cukup satu aksen tipis dari token yang ada.
- [ ] Muncul di: layar pilih kota (kartu papan stasiun), kepala peta (siluet tipis), animasi pembuka (kereta tiba, papan stasiun, cap tercetak), Profil (buku cap).
- [ ] Mulai dari **kanvas eksplorasi** untuk Fukuoka dan Hiroshima (papan stasiun, siluet, cap, tiket). Setelah gayanya disetujui, kota lain mengikuti template yang sama.

## P1: Struktur Kota

- [ ] Layar pilih atau pindah kota (kartu per kota, progres, kota terkunci dengan gambar tiket).
- [ ] Id unit per kota yang tidak bentrok (mis. `k2-u1`). Menambah kota **tidak boleh** mereset progres (jangan menaikkan `CURRICULUM_VERSION`).
- [ ] Tes tiket ke kota berikutnya: sekitar 40 soal dari semua tahap, banyak soal tanpa bantuan, ada mengetik dan cara baca kanji, lulus 85%, jeda 24 jam kalau gagal.
- [ ] **Animasi pembuka setiap kota**, diputar sekali saat kota itu pertama kali terbuka:
  - Kota 1: muncul setelah tes penempatan selesai, sebelum masuk peta.
  - Kota 2: muncul setelah tiket berhasil didapat (lulus tes tiket atau menamatkan Kota 1).
  - Kota berikutnya: polanya sama, setelah tiket kota itu didapat.
  - Isinya: kucingmu menarik koper, naik Shinkansen, lalu tiba di stasiun kota baru, disusul nama kota dan suasana khasnya.
  - Kalau tes penempatan langsung menempatkan pengguna di kota yang lebih tinggi, yang diputar animasi kota tujuan.
  - Pengguna lama yang sudah melewati tes penempatan melihat animasi Kota 1 sekali saat pertama membuka aplikasi setelah fitur ini rilis.
  - Bisa diputar ulang dari layar pilih kota, dan bisa dilewati. Mati di `prefers-reduced-motion` (langsung ke kartu kota).
- [ ] Tab Huruf dan tab Kata dibagi per kota.
- [ ] Ciri khas tiap kota untuk latar obrolan, kostum, dan animasi pembuka (mis. yatai di Fukuoka, Momotaro di Okayama, takoyaki di Osaka, geta di Kyoto).

## P1: Kurikulum yang terarah

Pelajaran dari kurikulum lama: tanpa kerangka dari luar, konten jadi acak. Semua kota setelah Minna no Nihongo diturunkan dari kerangka yang jelas.

- [ ] Tambah *can-do* untuk setiap unit Kota 1 (mis. "bisa memperkenalkan diri dan menanyakan pekerjaan orang").
- [ ] Dokumen **Kerangka kurikulum atum**: semua kota sampai B2 dengan *can-do*-nya, sebelum Kota 3 dikerjakan.
- [ ] Acuan peta tingkat: **JF Standard** (Japan Foundation, mengikuti CEFR), dengan **Marugoto** dan **Irodori** sebagai acuan struktur dan topik (Irodori untuk hidup dan kerja di Jepang). Hanya acuan, isinya tidak disalin; cek ketentuan pemakaiannya.
- [ ] Urutan penurunan, selalu: tingkat → kota (tema) → unit (satu *can-do*) → pola → kosakata → soal. Contoh: Kota 3 "Hidup sehari-hari" → "Ke dokter" → menjelaskan gejala dan memahami petunjuk obat → ～んです, ～たほうがいい, ～てください → 熱, せき, 薬, 食後 → soal dan obrolan di klinik.
- [ ] Setiap kota punya dokumen spesifikasi (unit, *can-do*, pola baru per unit, batas kosakata dan kanji) yang disetujui sebelum generator membuat konten.

**Kesinambungan antarkota** (supaya tidak terasa tiba-tiba beda):

- Bentuk sesi, jenis soal, kartu pola, peta, obrolan, ulangan unit, dan ujian tahap sama di semua kota. Jenis soal baru (mis. bacaan panjang) dikenalkan pelan-pelan dengan contoh.
- Kota 3–4 tetap memakai urutan pola Chukyu sebagai acuan (lanjutan langsung Shokyu); yang berubah hanya tema dan situasinya.
- Unit pertama Kota 3 adalah jembatan: ulangan campuran tingkat dasar dalam situasi sehari-hari. Tes tiket ke Kota 3 juga memeriksa kesiapan.
- Unit awal Kota 3 dicoba dulu oleh pengguna yang sudah menamatkan Kota 2 sebelum dirilis.

## P1: Kualitas dan gerbang kualitas

- [ ] Tinjauan konten Kota 1 oleh guru atau penutur asli (penting sebelum berbayar).
- [ ] Variasi soal dan pengulangan yang lebih pintar di dalam sesi.
- [ ] Tanya pengguna langsung: apa yang membantu, mau bayar berapa.
- [ ] Sisa kecil: furigana terpotong di tombol pilihan.

**Gerbang kualitas setiap kota:** (1) dokumen spesifikasi disetujui, (2) konten dibuat dan `check:content` lolos, (3) ditinjau guru atau penutur asli, minimal sampel tiap unit, (4) diuji pengguna sungguhan, (5) baru dirilis.

- [ ] Cari satu atau dua peninjau (guru bahasa Jepang atau penutur asli), dibayar per unit atau barter kredit dan akses.

## P2: Kota 2 (Shokyu II, bab 26–50)

- [ ] `docs/Pemetaan_MNN2_atum.md`: bab ke tahap dan unit, pola sebagai pusat.
- [ ] Generator `tools/content-generator/mnn2/` meniru `mnn1/`.
- [ ] Konten tahap demi tahap: bentuk biasa, ～んです, potensial, ajakan (意向形), pasif, kausatif, keigo. Setiap tahap: obrolan kucing, terjemahan Inggris, suara, ujian tahap.
- [ ] Kanji Kota 2 (total sampai sekitar 300).
- [ ] 24 kostum baru (3 per tahap).
- [ ] Pertumbuhan kucing setelah Lv 33.
- [ ] Pos tes penempatan untuk Kota 2 (kalau diputuskan boleh).
- [ ] Tambah *can-do* untuk setiap unit Kota 2.

## P2: Aplikasi mobile

- [ ] Bungkus dengan **Capacitor** (kode React tetap).
- [ ] Fitur native supaya lolos review Apple: notifikasi pengingat streak, suara offline, getar di iPhone.
- [ ] Akun developer: Apple US$99 per tahun, Google US$25 sekali.
- [ ] TestFlight dan tes internal Play Store, lalu rilis publik.
- [ ] Judul, kata kunci, dan screenshot toko aplikasi.

## P2: Kerangka Kota 3 dan seterusnya

- [ ] Selesaikan dokumen Kerangka kurikulum atum dan spesifikasi Kota 3.
- [ ] Jenis soal baru: bacaan panjang, pemahaman teks, dengar percakapan panjang.
- [ ] Kanji sampai sekitar 650, furigana bertahap.
- [ ] Perencanaan suara (klip jauh lebih banyak, ukuran paket).
- [ ] Latihan harian tanpa batas, cerita per kota.

## P3: Pemasukan pertama

- [ ] **Feed Atum** (contoh tingkat):
  - 🐟 Ikan kering (Rp15 ribu): animasi makan sesuai kepribadian, ごちそうさまでした！, lencana Pendukung.
  - 🍙 Onigiri (Rp35 ribu): + kostum eksklusif pendukung.
  - 🍱 Bento (Rp75 ribu): + bingkai emas kartu kucing, nama di halaman Terima kasih (opsional).
  - Kucing tidak pernah sedih atau kelaparan kalau tidak diberi makan.
- [ ] Sistem pembelian: RevenueCat (Apple dan Google), payment gateway web (Midtrans atau Xendit, QRIS dan e-wallet).
- [ ] Status pembelian dicatat di server (mis. webhook RevenueCat ke tabel tanpa izin tulis untuk pengguna). Data di `progress` bisa diubah pemiliknya sendiri, jadi tidak boleh dipakai untuk hak beli atau papan peringkat.
- [ ] Legal: perbarui Privasi, tambah Syarat Layanan, cek kewajiban PSE (Komdigi), konsultasi soal pemakaian nama Minna no Nihongo.
- [ ] Ubah teks "Gratis sepenuhnya, tanpa langganan" (aplikasi dan video promo) dan beri tahu pengguna lama.

## P3: Tiket kota

- [ ] Mulai setelah Kota 2 selesai dan sinyal nilai terlihat (retensi bagus, pengguna merasa terbantu, ada yang mau bayar).
- [ ] Kota 1 gratis. Kota berikutnya: lulus tes tiket (gratis) atau beli tiket sekali bayar (contoh Rp49–99 ribu), akses selamanya.

## P3: atum Pass

Nama "pass" terinspirasi pass kereta wisata, tapi **bukan** nama atau logo JR Pass atau Japan Rail Pass (milik grup JR).

| | Tiket kota | atum Pass |
| --- | --- | --- |
| Analogi | Tiket Shinkansen satu jurusan | Kartu pas untuk naik kereta sepuasnya |
| Bayar | Sekali, per kota | Per periode |
| Isi | Membuka satu kota selamanya | Semua kota terbuka selama pass aktif, plus fasilitas |
| Cocok untuk | Yang belajar pelan, kota demi kota | Yang ingin belajar cepat dan lengkap |

- [ ] Pass berbatas waktu, bukan hanya langganan otomatis: **7 hari**, **30 hari**, **1 tahun** (paling hemat). Cocok dengan kebiasaan beli paket di Indonesia; langganan otomatis tetap ditawarkan bagi yang mau.
- [ ] Fasilitas selain semua kota: latihan dan ulangan pintar tanpa batas, obrolan kucing tambahan, cap stasiun dan kostum khusus pemegang pass, statistik belajar yang lebih dalam.
- [ ] Dijual setelah ada beberapa kota dan nilainya terbukti. Status pass dicatat di server, sama seperti pembelian lain.
- [ ] Alternatif nama: Paw Pass, Neko Pass (ねこパス).

## P3: Kota 3 dan seterusnya

- [ ] Konten kota demi kota, melewati gerbang kualitas yang sama.

---

## Marketing (jalan paralel)

**Sasaran:** calon pekerja dan peserta magang ke Jepang (Tokutei Ginou, LPK); pelajar dan mahasiswa yang kursus; penggemar anime dan budaya Jepang.

**Saluran:**

- TikTok, Reels, Shorts rutin dari alat video promo (`tools/promo-video`): kata sehari bareng Atum, kepribadian keempat kucing, Feed Atum.
- Komunitas: grup WhatsApp dan Telegram pelajar, klub Jepang kampus, kerja sama LPK dan tempat kursus.
- Ajak teman: dua-duanya dapat kostum eksklusif.
- Toko aplikasi (ASO) dan halaman atum.pet yang bisa ditemukan di Google.

**Akun konten otomatis** (setelah atum matang, sekitar rilis mobile):

- Format "1 menit bareng Atum": berita, sejarah, budaya, dan musim di Jepang, dengan 1–3 kata atau kalimat Jepang beserta suara dan furigana, ditutup kuis kecil dan ajakan ke atum.pet.
- Rubrik per kucing: Atum kata hari ini, Miko budaya santai, Ace berita dan fakta cepat, Mochi makanan dan musim.
- Produksi otomatis dengan alat video promo dan suara Kokoro; naskah disiapkan otomatis tapi **selalu ditinjau manusia** sebelum diunggah (akurasi, label konten AI, hak cipta).
- Unggah terjadwal lewat Instagram Graph API dan TikTok Content Posting API, atau manual dulu. Satu video sehari di awal.
- Sambil menunggu: kumpulkan ide topik di satu catatan.

**Pesan utama:** teman belajar yang mengikuti urutan buku di kelasmu, ditemani kucing yang tumbuh bersamamu.

## Biaya rutin

| Pos | Sekarang | Setelah rilis mobile |
| --- | --- | --- |
| Domain atum.pet (Cloudflare) | US$20,20 per tahun | sama |
| Cloudflare Pages, R2, Web Analytics, Email Routing | gratis (R2 gratis sampai 10 GB) | sama |
| Supabase | gratis | gratis; Pro sekitar US$25 per bulan kalau butuh backup otomatis atau sudah ramai |
| SMTP (Resend atau Brevo) | gratis dalam kuota bulanan | sama |
| Apple Developer | – | US$99 per tahun |
| Google Play | – | US$25 sekali |

## Usulan minggu depan

1. Putuskan keputusan terbuka nomor 2 (ukuran unit).
2. P0: beli atum.pet, Cloudflare Pages, login Google atas nama atum, email dan SMTP, lupa kata sandi, amankan nama media sosial.
3. P0: kueri retensi dari Supabase.
4. P1: dokumen revisi konteks Kota 1 (sehari-hari), kanvas desain kota (Fukuoka dan Hiroshima), struktur Kota (Kota 1 resmi jadi Fukuoka, layar kota, animasi pembuka Kota 1), lalu dokumen pemetaan Kota 2.
5. Kalau masih ada waktu: kanji K1 sampai K5 atau tahap pertama Kota 2.
