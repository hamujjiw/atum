# Backup dan pemulihan Supabase

Paket gratis Supabase tidak punya backup otomatis. Saat dijalankan manual, workflow `.github/workflows/backup-supabase.yml` mengekspor data tabel `profiles`, `progress`, `srs`, `admins`, `saweria_donations`, `feedback`, `content_reports`, `login_events`, `buku_paw_downloads`, dan `client_errors` (tabel internal sementara `_client_error_rate` tidak ikut), mengenkripsinya, dan menyimpannya sebagai artefak GitHub Actions selama 3 hari.

**Belum ikut dicadangkan** (25 Desember 2026): `entitlements`, `purchases`, `access_settings`, `announcements`, `announcement_receipts`, `announcement_targets`, `poll_answers`, `poll_windows`, `rank_players`, `rank_members`, `rank_weeks`, `event_settings`, dan `support_milestone_*`. Dua yang pertama menyimpan paket dan pembelian pengguna, jadi **workflow harus ditambah sebelum penjualan dibuka**. Tabel baru ditambahkan ke daftar workflow di PR yang sama dengan migrasinya.

## Menyalakan

1. Di dasbor Supabase buka Connect, pilih **Session pooler**, salin alamatnya (berisi kata sandi database). Di GitHub: Settings > Secrets and variables > Actions > New repository secret, nama `SUPABASE_DB_URL`.
2. Buat kata sandi panjang acak, simpan di pengelola kata sandi, lalu isi sebagai secret `BACKUP_PASSPHRASE`. Tanpa kata sandi ini backup tidak bisa dibuka.
3. Buka tab Actions > Backup Supabase > Run workflow untuk mencoba sekali. Pastikan ada artefak `atum-backup-terenkripsi`.

## Apa yang termasuk

- Isi tabel public saja. Akun (tabel `auth`, termasuk hash kata sandi) **tidak** diekspor, supaya data paling sensitif tidak ikut tersimpan di GitHub. Setelah pemulihan, pengguna masuk lagi dengan Google atau atur ulang kata sandi.
- Skema tabel tidak ikut; skemanya ada di `supabase/migrations/`.

## Memulihkan

1. Unduh artefak dari tab Actions, ekstrak zip-nya, lalu dekripsi:
   `gpg --output backup.sql.gz --decrypt atum-backup-TANGGAL.sql.gz.gpg`
2. Pastikan proyek tujuan sudah punya tabel (jalankan migrasi di `supabase/migrations/`) dan akun pengguna dengan id yang sama sudah ada di `auth.users` (profil memakai kunci asing ke akun itu).
3. Muat data sebagai pemilik tabel (`postgres`) dalam satu transaksi dengan `ON_ERROR_STOP=1`, sambil menonaktifkan sementara keempat trigger pembatas laju agar `created_at` historis tidak ditimpa `now()` dan baris di atas batas per jam tidak ditolak (pemeriksaan kunci asing tetap aktif karena hanya trigger bernama yang dinonaktifkan):

   ```bash
   (
     set -euo pipefail
     tmp="$(mktemp)"
     trap 'rm -f "$tmp"' EXIT
     {
       printf '%s\n' \
         'BEGIN;' \
         'ALTER TABLE public.feedback DISABLE TRIGGER feedback_limit;' \
         'ALTER TABLE public.content_reports DISABLE TRIGGER content_reports_limit;' \
         'ALTER TABLE public.buku_paw_downloads DISABLE TRIGGER buku_paw_downloads_limit;' \
         'ALTER TABLE public.client_errors DISABLE TRIGGER client_errors_limit;'
       gzip -dc backup.sql.gz
       printf '%s\n' \
         'ALTER TABLE public.feedback ENABLE TRIGGER feedback_limit;' \
         'ALTER TABLE public.content_reports ENABLE TRIGGER content_reports_limit;' \
         'ALTER TABLE public.buku_paw_downloads ENABLE TRIGGER buku_paw_downloads_limit;' \
         'ALTER TABLE public.client_errors ENABLE TRIGGER client_errors_limit;' \
         'COMMIT;'
     } > "$tmp"
     psql -v ON_ERROR_STOP=1 -f "$tmp" "ALAMAT_DATABASE"
   )
   ```

   Karena memakai `BEGIN;` dan `COMMIT;` eksplisit (tanpa `--single-transaction`), kegagalan di tengah `gzip` atau `psql` akan membatalkan seluruh transaksi otomatis sehingga keempat trigger tidak pernah tertinggal mati.

4. Periksa jumlah baris tiap tabel serta contoh tanggal `created_at` historisnya.

Untuk proyek baru yang akunnya kosong, pemulihan hanya berguna kalau akun dibuat ulang dengan id lama. Backup ini terutama melindungi dari data yang terhapus atau rusak di proyek yang sama, bukan dari proyek yang hilang seluruhnya. Kalau itu juga ingin dicakup, pakai paket Supabase Pro yang punya backup penuh.
