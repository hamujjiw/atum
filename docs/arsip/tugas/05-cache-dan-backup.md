# 05. Cache aset dan backup terjadwal

## A. Cache permanen `/assets/`

- Nama berkas di `dist/assets/` sudah memuat sidik isi (hash) dari Vite, jadi aman di-cache selamanya.
- Tambahkan aturan `headers` di `vercel.json`: `Cache-Control: public, max-age=31536000, immutable` untuk `/assets/(.*)`. Jangan ubah `index.html` (harus selalu segar).
- Periksa apakah paket suara (`voice-*.bin`) ikut di `/assets/` dengan nama bersidik. Kalau tidak, jangan beri `immutable`.
- Catat padanannya untuk Cloudflare Pages (`_headers`) di tugas 16, tapi jangan buat dulu.

## B. Backup terjadwal Supabase

- GitHub Actions terjadwal (misalnya harian) yang mengekspor tabel `profiles`, `progress`, `srs`, `admins` dengan `pg_dump` atau Supabase CLI.
- Kredensial database **hanya** dari GitHub Secrets. Jangan pernah di repo atau log.
- Hasil backup **tidak boleh** disimpan sebagai artefak publik. Simpan sebagai artefak Actions yang hanya bisa dibuka pemilik repo dengan masa simpan terbatas, atau terenkripsi. Jelaskan pilihannya ke pemilik proyek sebelum mengaktifkan.
- Sertakan langkah memulihkan (restore) di `docs/` singkat.

## Kriteria selesai

- Header cache terlihat di build Vercel (bisa dicek setelah deploy oleh pemilik proyek).
- Workflow backup tervalidasi sintaksnya dan bisa dijalankan manual (`workflow_dispatch`). Pemilik proyek yang mengisi secret dan menyalakannya.
