# 18. Uji dan rapikan layout di berbagai ukuran HP

## Latar belakang

Tata letak layar satu langkah dirapatkan untuk 375 x 660 (iPhone mini di Safari), lewat tingkat rapat `max-height: 720px` dan `760px`. Pemeriksaan 29 Oktober 2026 di 8 ukuran (320x568, 360x640, 360x800, 375x667, 375x812, 390x844, 412x915, 430x932) menemukan:

- **Tidak ada gulir ke samping** di ukuran mana pun.
- Ukuran tinggi (360x800 ke atas) semua layar satu langkah muat tanpa gulir.
- Layar satu langkah yang masih bergulir ke bawah:
  - 360x640 (HP Android murah yang umum): sambutan 7 px, pilih kucing 61 px, alasan belajar 14 px.
  - 375x667 (iPhone SE dan 8): pilih kucing 13 px.
  - 320x568 (sangat kecil, jarang): sambutan 97 px, pilih kucing 188 px, alasan belajar 155 px, dan beberapa layar lain 31–40 px.

## Yang dikerjakan

1. Jadikan pemeriksaan ukuran ini tes e2e (matriks viewport) untuk layar satu langkah: sambutan, kenalan, pilih kucing, onboarding, kartu pola, soal, lembar umpan balik, lembar lapor, ringkasan sesi, obrolan, tes penempatan. Gagal kalau ada gulir ke samping, atau gulir ke bawah di layar yang seharusnya muat.
2. Rapikan tingkat rapat supaya 360x640 dan 375x667 muat. Tambahkan tingkat berikutnya (mis. `max-height: 640px`) untuk layar yang lebih pendek lagi, tanpa mengubah tampilan di layar yang lebih tinggi.
3. Putuskan batas terkecil yang didukung (usul: 360 x 640; 320 x 568 boleh bergulir sedikit).
4. Periksa juga layar tinggi dan lebar (412x915, 430x932) supaya tidak ada ruang kosong yang janggal.
5. Perbarui aturan 9 di `CLAUDE.md` dengan daftar ukuran yang diuji.

## Cara menjalankan pemeriksaan

Skrip penyapu ada di riwayat percakapan 29 Oktober 2026; intinya Playwright yang membuka tiap layar di tiap viewport lalu membandingkan `scrollHeight` dan `scrollWidth` dengan ukuran jendela, plus tangkapan layar untuk ditinjau.
