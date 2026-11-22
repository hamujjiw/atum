# 17. Login Google atas nama atum, SMTP, dan lupa kata sandi (setelah tugas 16)

## A. Login Google atas nama atum

- Halaman Google sekarang menampilkan alamat proyek Supabase. Jalur login langsung sudah ada di `src/services/supabase/google.ts` dan aktif kalau `VITE_GOOGLE_CLIENT_ID` diisi.
- Pemilik proyek: consent screen Google (nama atum, logo paw, beranda, Privasi, authorized domain atum.pet, email dukungan), Client ID didaftarkan di Supabase › Providers › Google.
- Claude: pastikan alurnya bekerja di atum.pet dan tes e2e cloud tetap lolos.

## B. Email dan SMTP

- Pemilik proyek: Cloudflare Email Routing (`halo@`, `dukungan@`), akun Resend (atau sejenisnya) dengan domain atum.pet terverifikasi, lalu SMTP itu dipasang di Supabase dengan pengirim `noreply@atum.pet`.
- Claude: tulis ulang template email Supabase (konfirmasi akun, atur ulang kata sandi, ganti email) dengan gaya atum, dalam bahasa Indonesia dan Inggris kalau memungkinkan. Simpan sumber templatenya di repo (mis. `supabase/templates/`).
- Periksa dulu: apakah pengirim bawaan Supabase sekarang hanya mengirim ke anggota tim proyek. Kalau iya, pendaftaran email untuk pengguna biasa bergantung pada SMTP ini.

## C. Lupa kata sandi

- Tautan "Lupa kata sandi?" di `/masuk` (mode email).
- Halaman atur ulang setelah membuka tautan email (`resetPasswordForEmail`, lalu `updateUser` dengan sandi baru), lewat `authService`.
- Pesan yang jelas untuk email tidak terdaftar tanpa membocorkan apakah email itu terdaftar.
- Teks di `id.ts` dan `en.ts`, tes e2e cloud dengan Supabase tiruan.

## Kriteria selesai

Login Google menampilkan nama atum, email konfirmasi dan atur ulang sampai ke alamat pengguna biasa, dan alur lupa kata sandi lolos tes.
