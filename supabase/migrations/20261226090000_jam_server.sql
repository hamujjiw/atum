-- Jam server ikut dikirim bersama hak akses, supaya semua tanggal paket (kunci, mulai, dan habis) dihitung dari jam
-- server dan bukan dari jam perangkat. `access_mine` dan `sync_pull` memakai fungsi ini, jadi ikut membawanya.
create or replace function public.access_public()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'now', pg_catalog.now(),
    'lockAt', s.lock_at,
    'shop', s.shop,
    'manekiTaken', (select count(*) from public.entitlements e where e.kind = 'maneki' and e.revoked_at is null)
  ) from public.access_settings s;
$$;
