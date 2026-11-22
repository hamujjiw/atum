# 01. Angka retensi untuk admin

## Tujuan

Tahu apakah orang kembali belajar. Vercel Analytics tidak bisa menghitung retensi akun, jadi angkanya diambil dari Supabase.

## Yang dibuat

1. **Kueri SQL** (disimpan di `supabase/queries/retensi.sql`, bukan migrasi) yang menghitung:
   - akun baru per hari (30 hari terakhir),
   - retensi hari ke-1, ke-7, ke-30 per kohort tanggal daftar,
   - pengguna aktif harian dan bulanan (DAU/MAU),
   - unit atau pelajaran terakhir yang diselesaikan pengguna yang berhenti (tidak aktif lebih dari 7 hari).
2. **Bagian Admin di Pengaturan** (hanya untuk `useAdmin`) yang menampilkan ringkasan angka-angka itu, atau minimal tautan ke cara menjalankan kueri di dasbor Supabase. Pilih yang paling sederhana dan aman.

## Konteks

- Tabel: `profiles`, `progress`, `srs` (lihat `supabase/migrations/` dan `src/services/supabase/database.ts`). Isi `progress` berupa jsonb dengan bentuk yang sama seperti di aplikasi (`src/services/types.ts`, `src/domain/progressModel.ts`).
- "Aktif di hari X" perlu sumber waktu. Periksa dulu apa yang tersedia: kolom `updated_at`, riwayat XP harian di `progress` (misalnya `history`), atau tanggal streak. Pilih sumber yang paling akurat dan jelaskan keterbatasannya.
- RLS hanya mengizinkan pengguna membaca barisnya sendiri. Kalau angka ditampilkan di aplikasi untuk admin, **jangan** melonggarkan RLS tabel pengguna. Buat fungsi `security definer` yang hanya bisa dipanggil admin (cek tabel `admins` di dalam fungsi) dan hanya mengembalikan angka agregat, tanpa data pribadi. Itu berarti migrasi baru. Tulis migrasinya, tapi **jangan diterapkan** ke proyek Supabase sebelum pemilik proyek setuju.

## Kriteria selesai

- Kueri bisa dijalankan di SQL editor Supabase dan hasilnya masuk akal.
- Tidak ada data pribadi (email, nama) yang keluar dari fungsi agregat.
- Kalau ada tampilan admin: hanya admin yang bisa membuka, dan pengguna biasa mendapat penolakan dari server, bukan hanya disembunyikan di tampilan.

## Cara tes

Jalankan kueri di SQL editor. Untuk tampilan admin, pakai akun admin dan akun biasa.
