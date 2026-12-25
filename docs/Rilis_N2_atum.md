# Rilis N2

N2 (Shizuoka, Yokohama, Tokyo, Sendai, Paw 169 sampai 264) sudah lengkap di aplikasi dan ditutup satu saklar: `N2_RELEASED` di `src/domain/city.ts` (keputusan pemilik 24 Desember 2026: siap rilis, dibuka hanya kalau pemilik bilang).

## Yang ikut terbuka

Saat `N2_RELEASED` bernilai `true`:

- empat kota N2 di peta, Pilih Kota, Kata, Kanji, Pola, dan Profil;
- Simulasi N2, contoh soal, dan Latihan soal N2;
- Buku Paw 169 sampai 264 (PDF dan halaman dengar);
- tulisan paket berubah dari "Akses N2 begitu rilis" menjadi akses langsung;
- peta rute dan tulisan level di onboarding, pilihan level N2, tes penempatan, dan tes tiket keempat kota N2;
- label dan banner "Segera hadir" hilang, tanpa menjanjikan N1.

Kunci paket sudah mencakup N2 (`src/domain/access.ts`), jadi N2 harus dibuka bersamaan dengan atau sesudah tanggal kunci. Kalau dibuka lebih dulu, N2 gratis untuk semua orang.

## Langkah rilis

1. Ubah `N2_RELEASED` menjadi `true`.
2. `git mv tools/buku-paw/unreleased-n2/*.pdf public/buku/`. Jangan dipindah lebih awal: berkas di `public/` bisa dibuka siapa saja lewat alamatnya.
3. Ganti "sampai N3" menjadi "sampai N2" di judul dan `og:title` `index.html`.
4. Jalankan pemeriksaan biasa, `tests/e2e/n2-release.spec.ts`, dan `tests/e2e/onboarding-route.spec.ts`. Tes yang menganggap N2 tertutup melewati dirinya sendiri.
5. Gabungkan sesudah tanggal kunci dipasang di dashboard Paket.

## Yang belum

- Isi N2 menunggu dibaca penutur asli.
