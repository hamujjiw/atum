-- Kursus diperluas sampai N5: ada kostum untuk tiap unit dan tiap ujian tahap. Daftar kostum yang sah dijaga
-- aplikasi (isCostume), jadi kolom ini cukup memeriksa bentuk namanya supaya kostum baru tidak perlu migrasi.

alter table public.profiles drop constraint if exists profiles_costume_check;

alter table public.profiles
  add constraint profiles_costume_check check (costume ~ '^[a-z][a-z0-9-]{0,31}$');
