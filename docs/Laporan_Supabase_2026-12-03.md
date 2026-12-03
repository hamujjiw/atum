# Laporan Kesehatan Supabase atum (3 Desember 2026)

Pemeriksaan hanya-baca menggunakan Supabase Advisor (`security`, `performance`, `health`) terhadap proyek produksi atum pada **3 Desember 2026**. Tidak ada perubahan pada database dan tidak ada data pengguna yang dibaca atau dicatat di dokumen ini.

## Ringkasan

| Kategori | ERROR | WARN | INFO |
| --- | ---: | ---: | ---: |
| Keamanan (`security`) | 0 | 3 | 0 |
| Performa (`performance`) | 0 | 0 | 2 (5 objek) |
| Kesehatan (`health`) | 0 | 0 | 0 |

Secara umum kesehatan database baik: tidak ada temuan tingkat `ERROR`, RLS sudah aktif pada tabel aplikasi, dan tidak ada isu kesehatan sistem.

---

## 1. Temuan Keamanan (`security`)

### 1.1 `extension_in_public` (WARN)
- **Objek:** ekstensi `pg_net` di skema `public`.
- **Keterangan:** Ekstensi yang dipasang di skema `public` ikut terekspos pada jalur pencarian default.
- **Rujukan:** [Supabase Database Linter 0014](https://supabase.com/docs/guides/database/database-linter?lint=0014_extension_in_public)
- **Usulan tindak lanjut (PR migrasi terpisah):** Pindahkan `pg_net` ke skema `extensions` (atau skema khusus ekstensi) setelah memastikan fungsi/cron ringkasan saran harian (`20261203120000_ringkasan_saran.sql`) tetap dapat memanggil `net.http_post`.

### 1.2 `authenticated_security_definer_function_executable` (WARN)
- **Objek:** fungsi `public.delete_account()` (`SECURITY DEFINER`, dapat dipanggil oleh role `authenticated`).
- **Keterangan:** Advisor menandai setiap fungsi `SECURITY DEFINER` yang bisa dipanggil pengguna masuk lewat RPC.
- **Rujukan:** [Supabase Database Linter 0029](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable)
- **Penilaian:** **Disengaja.** Aplikasi membutuhkan RPC ini untuk fitur "Hapus akun" di Pengaturan agar pengguna dapat menghapus barisnya sendiri di `auth.users` beserta datanya (`20260926120000_delete_account.sql`). Selama fungsi tetap membatasi penghapusan hanya pada `auth.uid()` dan memakai `set search_path = ''`, tidak perlu diubah.

### 1.3 `auth_leaked_password_protection` (WARN)
- **Objek:** pengaturan Supabase Auth.
- **Keterangan:** Perlindungan terhadap kata sandi yang pernah bocor (pengecekan HaveIBeenPwned.org) saat ini nonaktif.
- **Rujukan:** [Supabase Auth Password Security](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)
- **Usulan tindak lanjut:** Aktifkan di Dasbor Supabase (Authentication > Providers/Settings) bila tersedia pada paket Supabase yang digunakan. Pengaturan ini tidak bisa dilakukan lewat berkas migrasi SQL.

---

## 2. Temuan Performa (`performance`)

### 2.1 `unindexed_foreign_keys` (INFO)
- **Objek:** `public.feedback` (`feedback_user_id_fkey` pada kolom `user_id`).
- **Keterangan:** Foreign key `user_id` belum memiliki indeks penutup, sehingga penghapusan akun (`on delete set null`) atau kueri filter per `user_id` (termasuk trigger `limit_feedback`) melakukan pemindaian berurutan.
- **Rujukan:** [Supabase Database Linter 0001](https://supabase.com/docs/guides/database/database-linter?lint=0001_unindexed_foreign_keys)
- **Usulan tindak lanjut (PR migrasi terpisah):** Tambahkan partial index ringan:
  ```sql
  create index if not exists feedback_user_id_idx
    on public.feedback (user_id)
    where user_id is not null;
  ```

### 2.2 `no_primary_key` (INFO — 4 tabel arsip)
- **Objek:** `backup_pra_n5_20261128.srs`, `backup_pra_n5_20261128.admins`, `backup_pra_n5_20261128.profiles`, `backup_pra_n5_20261128.progress`.
- **Keterangan:** Empat tabel cadangan pra-rilis N5 tidak memiliki primary key.
- **Rujukan:** [Supabase Database Linter 0004](https://supabase.com/docs/guides/database/database-linter?lint=0004_no_primary_key)
- **Penilaian:** Tidak berdampak ke aplikasi karena skema `backup_pra_n5_20261128` hanya arsip statis. Pemilik dapat mempertimbangkan menghapus skema cadangan tersebut bila masa transisi rilis N5 sudah dianggap cukup aman.

---

## 3. Temuan Kesehatan (`health`)

Tidak ada temuan (`0 lints`).

---

## 4. Keputusan Pemilik (3 Desember 2026)

- **(a) Indeks `public.feedback (user_id)`:** **Disetujui.** Berkas migrasi dicatat di `supabase/migrations/20261203140000_indeks_saran.sql` dan sudah diterapkan pilot ke produksi (bersama kebijakan admin `public.feedback` dari PR #166).
- **(b) Memindahkan ekstensi `pg_net`:** **Ditolak.** Dibiarkan di skema sekarang.
- **(c) Perlindungan kata sandi bocor (HaveIBeenPwned):** **Dinyalakan sendiri oleh pemilik** di dasbor Supabase Auth.
- **(d) Skema cadangan `backup_pra_n5_20261128`:** **Disimpan sampai akhir Desember 2026.**
