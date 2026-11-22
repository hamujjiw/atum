# 16. Migrasi ke Cloudflare Pages dan atum.pet (setelah domain dibeli)

## Persiapan oleh pemilik proyek

- Beli atum.pet di Cloudflare Registrar (data asli, perpanjangan otomatis).
- Sambungkan repo GitHub ke Cloudflare Pages.

## Langkah

1. Konfigurasi build Pages: perintah `npm run build`, keluaran `dist`, versi Node sesuai proyek. Pengalihan semua rute ke `index.html` lewat `_redirects` (pengganti `rewrites` di `vercel.json`).
2. `_headers`: cache permanen untuk `/assets/*` (sama dengan tugas 05).
3. Variabel lingkungan di Pages: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_GOOGLE_CLIENT_ID`.
4. Ganti Vercel Web Analytics (`@vercel/analytics` di `App.tsx`) dengan Cloudflare Web Analytics, perbarui halaman Privasi dan aturan backend di `CLAUDE.md`.
5. Tes di alamat `.pages.dev` (alamat itu ditambahkan sementara ke Supabase Redirect URLs dan Google OAuth oleh pemilik proyek): smoke test `/mulai`, login Google, sinkron progres, satu pelajaran dengan suara, XP tersimpan.
6. Pasang atum.pet, perbarui Supabase (Site URL, Redirect URLs) dan Google OAuth (origin, redirect `https://atum.pet/masuk/lanjut`). Pemilik proyek yang mengubah dasbornya; tuliskan nilai persisnya.
7. Alihkan `atumu.vercel.app` ke atum.pet. Setelah masa peralihan, hapus alamat lama dari Supabase dan Google OAuth.
8. Opsional menyusul: paket suara ke R2 di `suara.atum.pet` (`VITE_VOICE_URL`).
9. Perbarui `CLAUDE.md` bagian Deploy dan alamat di video promo.

## Kriteria selesai

Smoke test lolos di atum.pet, pengguna lama bisa login dan progresnya tertarik.
