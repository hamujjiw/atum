-- Toko kostum (docs/PRD_Kostum_atum.md Bagian 10): kostum yang dimiliki, koban yang dibelanjakan, koban bonus, dan
-- penanda migrasi dari sistem keping disimpan sebagai satu dokumen jsonb di profil, mengikuti UserDoc.closet.
-- Bentuknya dijaga aplikasi (normalizeCloset), jadi kolom ini cukup menjadi wadah. Baris lama mendapat '{}', yang
-- berarti belum dimigrasi: aplikasi memindahkan kostum lamanya saat akun itu masuk berikutnya.

alter table public.profiles
  add column if not exists closet jsonb not null default '{}'::jsonb;
