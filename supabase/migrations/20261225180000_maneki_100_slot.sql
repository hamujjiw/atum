-- Slot Maneki 50 menjadi 100 (keputusan pemilik, 25 Desember 2026). Harganya tetap. Semua pemeriksaan slot (beri akses,
-- pembayaran, halaman beli, dan dashboard) membaca fungsi ini, jadi cukup angkanya yang diganti.
create or replace function public._maneki_slots()
returns integer
language sql
immutable
set search_path = ''
as $$ select 100; $$;

revoke all on function public._maneki_slots() from public, anon, authenticated;

-- Halaman bayar di penyedia tutup sesudah 60 menit. Slotnya ditahan 5 menit lebih lama, supaya kabar pembayaran dari
-- menit terakhir tidak datang sesudah slotnya dilepas ke orang lain. Selain angka 65, isinya sama dengan
-- 20261225090000_pembayaran.sql.
create or replace function public._purchase_open(p_user uuid, p_kind text, p_months integer, p_terms text, p_locale text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.now();
  v_price integer := public._purchase_price(p_kind, p_months);
  v_shop boolean;
  v_row public.purchases;
  v_taken integer;
  v_held integer;
begin
  if v_price is null then
    raise exception 'invalid plan' using errcode = '22023';
  end if;
  -- Baris yang sama dikunci `_access_grant`, jadi hitungan slotnya selalu berurutan.
  select s.shop into v_shop from public.access_settings s where s.id for update;
  if not v_shop and not exists (select 1 from public.admins a where a.user_id = p_user) then
    raise exception 'shop closed' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.entitlements e
    where e.user_id = p_user and e.kind <> 'pass' and e.revoked_at is null
  ) then
    raise exception 'already lifetime' using errcode = '22023';
  end if;

  select * into v_row from public.purchases b
  where b.user_id = p_user and b.kind = p_kind and b.months is not distinct from p_months
    and b.status = 'pending' and b.checkout_url is not null and b.terms = p_terms
    and b.expires_at > v_now + interval '10 minutes'
  order by b.created_at desc limit 1;
  if found then
    return pg_catalog.jsonb_build_object('invoice', v_row.invoice, 'price', v_row.price, 'url', v_row.checkout_url);
  end if;

  if (
    select count(*) from public.purchases b
    where b.user_id = p_user and b.created_at > v_now - interval '1 hour'
  ) >= 10 then
    raise exception 'too many' using errcode = '22023';
  end if;

  if p_kind = 'maneki' then
    select count(*) into v_taken from public.entitlements e where e.kind = 'maneki' and e.revoked_at is null;
    if v_taken >= public._maneki_slots() then
      raise exception 'slots full' using errcode = '22023';
    end if;
    select count(distinct b.user_id) into v_held from public.purchases b
    where b.kind = 'maneki' and b.status = 'pending' and b.expires_at > v_now and b.user_id <> p_user;
    if v_taken + v_held >= public._maneki_slots() then
      raise exception 'slots held' using errcode = '22023';
    end if;
  end if;

  insert into public.purchases (invoice, user_id, kind, months, price, terms, locale, expires_at)
  values (
    'ATM-' || pg_catalog.to_char(v_now at time zone 'Asia/Jakarta', 'YYMMDD') || '-'
      || pg_catalog.upper(pg_catalog.left(pg_catalog.replace(pg_catalog.gen_random_uuid()::text, '-', ''), 8)),
    p_user, p_kind, p_months, v_price, p_terms, case when p_locale = 'en' then 'en' else 'id' end,
    v_now + interval '65 minutes'
  )
  returning * into v_row;
  return pg_catalog.jsonb_build_object('invoice', v_row.invoice, 'price', v_row.price, 'url', null);
end;
$$;

revoke all on function public._purchase_open(uuid, text, integer, text, text) from public, anon, authenticated;
