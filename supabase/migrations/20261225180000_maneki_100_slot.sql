-- Slot Maneki 50 menjadi 100 (keputusan pemilik, 25 Desember 2026). Harganya tetap. Semua pemeriksaan slot (beri akses,
-- pembayaran, halaman beli, dan dashboard) membaca fungsi ini, jadi cukup angkanya yang diganti.
create or replace function public._maneki_slots()
returns integer
language sql
immutable
set search_path = ''
as $$ select 100; $$;

revoke all on function public._maneki_slots() from public, anon, authenticated;
