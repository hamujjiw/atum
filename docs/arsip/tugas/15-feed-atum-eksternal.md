# 15. Feed Atum lewat halaman dukungan eksternal

## Keputusan

Untuk Kota 1–2, Feed Atum berupa tombol yang membuka halaman dukungan pihak ketiga (misalnya Saweria atau Trakteer). Tidak ada pembayaran di dalam aplikasi.

## Batasan yang wajib dijaga

- **Hanya di web.** Di aplikasi App Store dan Play Store, tautan ke pembayaran luar untuk barang atau hadiah digital bisa melanggar aturan toko. Siapkan saklar supaya tombol ini tidak tampil di build mobile nanti, dan catat di `CLAUDE.md`. Pemilik proyek memastikan aturan terbaru toko sebelum rilis mobile.
- **Tanpa hadiah digital otomatis dulu.** Balasan di aplikasi cukup ucapan terima kasih. Kalau nanti mau memberi lencana atau kostum, perlu cara mencocokkan pembayaran dengan akun (misalnya webhook dari layanan itu ke fungsi server yang mencatat ke tabel tanpa izin tulis pengguna). Itu tugas terpisah.
- Kucing tidak pernah sedih atau kelaparan kalau tidak diberi makan.
- Ini satu-satunya layanan eksternal tambahan. Sesuaikan aturan backend di `CLAUDE.md` dan halaman Privasi (tautan keluar, tidak ada data yang dikirim dari atum).

## Yang dibuat

1. Tombol "Feed Atum" di tempat yang tenang (mis. Profil atau ringkasan setelah menamatkan unit), bukan di tengah alur belajar. Ikon makanan kecil.
2. Lembar bawah singkat: Mochi menjelaskan bahwa atum gratis dan dukungan sukarela membantu biaya, lalu tombol menuju tautan. Alamat tautan dari variabel lingkungan (mis. `VITE_SUPPORT_URL`), tidak ditulis langsung di kode. Tombol tidak tampil kalau variabelnya kosong.
3. Teks di `id.ts` dan `en.ts`.

## Kriteria selesai

Tombol muncul di web saat `VITE_SUPPORT_URL` diisi, membuka tab baru, tidak muncul saat kosong, dan tes e2e mencakup kedua keadaan.
