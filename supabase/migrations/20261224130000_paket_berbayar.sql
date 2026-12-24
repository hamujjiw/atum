-- Fondasi paket berbayar (keputusan pemilik, 22 Desember 2026). Semuanya mati secara bawaan: `lock_at` kosong berarti
-- tidak ada materi yang terkunci, dan `shop` false berarti halaman beli hanya untuk admin. Penyedia pembayaran belum ada,
-- jadi hak akses diberikan admin lewat RPC sesudah pembayarannya masuk. Hak akses dan pengaturannya ikut jawaban
-- `sync_pull`. Butuh 20261222130000_pengumuman.sql.

-- Hak akses per akun. Pass berbatas waktu; Maneki dan Maneki Donatur selamanya.
create table public.entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('pass', 'maneki', 'maneki-donatur')),
  starts_at timestamptz not null default now(),
  -- Kosong berarti selamanya.
  ends_at timestamptz,
  source text not null default 'manual' check (char_length(source) between 1 and 40),
  created_at timestamptz not null default now(),
  -- Dicabut admin. Barisnya disimpan sebagai catatan.
  revoked_at timestamptz,
  check ((kind = 'pass') = (ends_at is not null)),
  check (ends_at > starts_at)
);
create index entitlements_user_idx on public.entitlements (user_id);
-- Satu paket selamanya per akun: donatur lama tidak ikut memakai slot Maneki.
create unique index entitlements_lifetime_idx on public.entitlements (user_id)
  where kind <> 'pass' and revoked_at is null;

-- Slot Maneki dihitung di setiap `sync_pull`.
create index entitlements_maneki_idx on public.entitlements (kind)
  where kind = 'maneki' and revoked_at is null;

-- Satu baris pengaturan. Baris ini juga yang dikunci saat slot Maneki dihitung.
create table public.access_settings (
  id boolean primary key default true check (id),
  -- Akun yang dibuat sebelum tanggal ini gratis sampai Paw 48; akun baru dan tamu sampai Paw 24.
  lock_at timestamptz,
  shop boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.access_settings (id) values (true);

alter table public.entitlements enable row level security;
alter table public.access_settings enable row level security;
revoke all on table public.entitlements, public.access_settings from public, anon, authenticated;
grant select on table public.entitlements to authenticated;
create policy "Akun membaca hak aksesnya sendiri" on public.entitlements
  for select to authenticated using (user_id = (select auth.uid()));

-- Pengaturan kunci untuk tamu dan jumlah slot Maneki yang terpakai. Tanpa data akun.
create function public.access_public()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'lockAt', s.lock_at,
    'shop', s.shop,
    'manekiTaken', (select count(*) from public.entitlements e where e.kind = 'maneki' and e.revoked_at is null)
  ) from public.access_settings s;
$$;

-- Pengaturan, tanggal akun dibuat, dan paket yang masih berlaku untuk akun yang memanggil.
create function public.access_mine()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select public.access_public() || pg_catalog.jsonb_build_object(
    'createdAt', (select u.created_at from auth.users u where u.id = auth.uid()),
    'plans', (
      select coalesce(
        pg_catalog.jsonb_agg(
          pg_catalog.jsonb_build_object('kind', e.kind, 'startsAt', e.starts_at, 'endsAt', e.ends_at)
          order by e.starts_at
        ),
        '[]'::jsonb
      )
      from public.entitlements e
      where e.user_id = auth.uid()
        and e.revoked_at is null
        and (e.ends_at is null or e.ends_at > pg_catalog.now())
    )
  )
  where auth.uid() is not null;
$$;

-- `sync_pull` yang sama, ditambah hak akses akun ini.
create or replace function public.sync_pull(p_uid uuid)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'admin', exists (select 1 from public.admins a where a.user_id = p_uid),
    'profile', (select pg_catalog.to_jsonb(p) from public.profiles p where p.id = p_uid),
    'progress', (select pg_catalog.to_jsonb(g) from public.progress g where g.user_id = p_uid),
    'srs', (select pg_catalog.to_jsonb(s) from public.srs s where s.user_id = p_uid),
    'announcement', case when p_uid = auth.uid() then public.announcement_pending() end,
    'eventPaused', public.event_paused(),
    'access', case when p_uid = auth.uid() then public.access_mine() end
  );
$$;

create function public._maneki_slots()
returns integer
language sql
immutable
set search_path = ''
as $$ select 50; $$;

-- Satu-satunya jalan menambah hak akses. Baris pengaturan dikunci lebih dulu, jadi dua permintaan bersamaan antre dan
-- slot ke-51 selalu ditolak. Jawabannya waktu berakhir, atau null untuk paket selamanya.
create function public._access_grant(p_user uuid, p_kind text, p_months integer, p_source text)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_start timestamptz := pg_catalog.now();
  v_end timestamptz;
begin
  perform 1 from public.access_settings s where s.id for update;
  if p_kind = 'pass' then
    if p_months is null or p_months not in (1, 3, 12) then
      raise exception 'invalid months' using errcode = '22023';
    end if;
    -- Pass baru menyambung Pass yang masih berjalan, jadi sisa harinya tidak hilang.
    select greatest(v_start, max(e.ends_at)) into v_start
    from public.entitlements e
    where e.user_id = p_user and e.kind = 'pass' and e.revoked_at is null;
    v_end := v_start + pg_catalog.make_interval(months => p_months);
  elsif p_kind in ('maneki', 'maneki-donatur') then
    if exists (
      select 1 from public.entitlements e
      where e.user_id = p_user and e.kind <> 'pass' and e.revoked_at is null
    ) then
      raise exception 'already lifetime' using errcode = '22023';
    end if;
    if p_kind = 'maneki' and (
      select count(*) from public.entitlements e where e.kind = 'maneki' and e.revoked_at is null
    ) >= public._maneki_slots() then
      raise exception 'slots full' using errcode = '22023';
    end if;
  else
    raise exception 'invalid kind' using errcode = '22023';
  end if;
  insert into public.entitlements (user_id, kind, starts_at, ends_at, source)
  values (p_user, p_kind, v_start, v_end, p_source);
  return v_end;
end;
$$;

-- Email hanya dicocokkan di server, tidak pernah dikembalikan.
create function public._access_account(p_email text)
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ids uuid[];
begin
  select pg_catalog.array_agg(u.id) into v_ids from auth.users u
  where pg_catalog.lower(u.email) = pg_catalog.lower(pg_catalog.btrim(p_email));
  if coalesce(pg_catalog.cardinality(v_ids), 0) <> 1 then
    raise exception 'no matching account' using errcode = '22023';
  end if;
  return v_ids[1];
end;
$$;

-- Admin: pengaturan dan jumlah paket aktif, tanpa ID atau email akun.
create function public.admin_access()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  return public.access_public() || (
    select pg_catalog.jsonb_build_object(
      'slots', public._maneki_slots(),
      'maneki', count(*) filter (where e.kind = 'maneki'),
      'donatur', count(*) filter (where e.kind = 'maneki-donatur'),
      'pass', count(distinct e.user_id) filter (where e.kind = 'pass' and e.ends_at > pg_catalog.now())
    )
    from public.entitlements e where e.revoked_at is null
  );
end;
$$;

create function public.admin_access_set(p_lock_at timestamptz, p_shop boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  update public.access_settings
  set lock_at = p_lock_at, shop = coalesce(p_shop, false), updated_at = pg_catalog.now()
  where id;
end;
$$;

create function public.admin_access_grant(p_email text, p_kind text, p_months integer default null)
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  return public._access_grant(public._access_account(p_email), p_kind, p_months, 'manual');
end;
$$;

-- Admin: cabut semua hak akses jenis itu dari satu akun. Jawabannya jumlah yang dicabut.
create function public.admin_access_revoke(p_email text, p_kind text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform public._admin_assert();
  update public.entitlements e set revoked_at = pg_catalog.now()
  where e.user_id = public._access_account(p_email) and e.kind = p_kind and e.revoked_at is null
    and (e.ends_at is null or e.ends_at > pg_catalog.now());
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function public._maneki_slots() from public, anon, authenticated;
revoke all on function public._access_grant(uuid, text, integer, text) from public, anon, authenticated;
revoke all on function public._access_account(text) from public, anon, authenticated;
revoke all on function public.access_public() from public;
revoke all on function public.access_mine() from public, anon;
revoke all on function public.admin_access() from public, anon;
revoke all on function public.admin_access_set(timestamptz, boolean) from public, anon;
revoke all on function public.admin_access_grant(text, text, integer) from public, anon;
revoke all on function public.admin_access_revoke(text, text) from public, anon;
grant execute on function public.access_public() to anon, authenticated;
grant execute on function public.access_mine() to authenticated;
grant execute on function public.admin_access() to authenticated;
grant execute on function public.admin_access_set(timestamptz, boolean) to authenticated;
grant execute on function public.admin_access_grant(text, text, integer) to authenticated;
grant execute on function public.admin_access_revoke(text, text) to authenticated;

comment on table public.entitlements is 'Hak akses paket per akun; dibaca pemiliknya lewat sync_pull, ditulis hanya lewat admin_access_grant dan admin_access_revoke. Terhapus bersama akunnya.';
comment on table public.access_settings is 'Pengaturan kunci materi dan halaman beli, satu baris; ditulis admin lewat admin_access_set.';
