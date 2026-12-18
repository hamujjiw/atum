-- Pelacak target dukungan publik ("atum goes mobile!") dengan pemisahan dua tabel:
-- 1. `support_milestone_config` (privat, tanpa izin baca/tulis publik) menyimpan nominal target rupiah.
-- 2. `support_milestone_public` (publik baca saja, tanpa kolom rupiah) hanya menyimpan persentase bulat
--    ke bawah (0..100), jumlah dukungan, dan status tercapai tiap tahap.
-- Ringkasan diperbarui otomatis lewat trigger pada `saweria_donations` dan `support_milestone_config`
-- serta disiarkan melalui Supabase Realtime saat halaman `/feed-atum` terbuka dan terlihat.

-- 1. Perluas sumber `saweria_donations` agar mendukung pencatatan manual oleh admin.
do $$
declare
  v_constraint text;
begin
  for v_constraint in
    select c.conname
    from pg_catalog.pg_constraint c
    join pg_catalog.pg_class t on t.oid = c.conrelid
    join pg_catalog.pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'saweria_donations'
      and c.contype = 'c'
      and (
        c.conname = 'saweria_donations_source_check'
        or exists (
          select 1
          from pg_catalog.pg_attribute a
          where a.attrelid = t.oid
            and a.attnum = any (c.conkey)
            and a.attname = 'source'
        )
      )
  loop
    execute format('alter table public.saweria_donations drop constraint if exists %I', v_constraint);
  end loop;
end
$$;

alter table public.saweria_donations
  add constraint saweria_donations_source_check
  check (source in ('webhook', 'csv', 'manual'));

-- 2. Konfigurasi target dukungan (privat, memuat nominal rupiah).
create table if not exists public.support_milestone_config (
  slug text primary key check (slug ~ '^[a-z0-9-]{1,40}$'),
  target_idr integer not null check (target_idr > 0),
  use_gross boolean not null default true,
  starts_at timestamptz,
  steps jsonb not null check (jsonb_typeof(steps) = 'array'),
  updated_at timestamptz not null default now()
);

alter table public.support_milestone_config enable row level security;
revoke all on table public.support_milestone_config from public, anon, authenticated;

comment on table public.support_milestone_config is 'Konfigurasi privat target dukungan (memuat target rupiah); tidak pernah boleh dibaca publik.';

-- 3. Ringkasan target dukungan publik (tanpa kolom rupiah sama sekali).
create table if not exists public.support_milestone_public (
  slug text primary key references public.support_milestone_config (slug) on delete cascade,
  percent integer not null default 0 check (percent between 0 and 100),
  support_count integer not null default 0 check (support_count >= 0),
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  updated_at timestamptz not null default now()
);

alter table public.support_milestone_public enable row level security;
revoke all on table public.support_milestone_public from public, anon, authenticated;
grant select on table public.support_milestone_public to anon, authenticated;

drop policy if exists "Publik membaca ringkasan milestone dukungan" on public.support_milestone_public;
create policy "Publik membaca ringkasan milestone dukungan" on public.support_milestone_public
  for select to anon, authenticated using (true);

comment on table public.support_milestone_public is 'Ringkasan publik agregat target dukungan (persentase dan jumlah dukungan saja, tanpa nominal rupiah).';

-- 4. Fungsi internal untuk menghitung ulang ringkasan publik dari `saweria_donations`.
create or replace function public.refresh_support_milestones()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  cfg record;
  v_total bigint;
  v_count integer;
  v_percent integer;
  v_steps jsonb;
begin
  -- Serialisasi pembaruan agregat agar dua webhook bersamaan tidak saling menimpa dengan snapshot lama.
  perform pg_advisory_xact_lock(20261218090000);

  for cfg in
    select slug, target_idr, use_gross, starts_at, steps
    from public.support_milestone_config
  loop
    select
      coalesce(sum(case when cfg.use_gross then d.amount_raw else d.amount_net end), 0)::bigint,
      count(*)::integer
    into v_total, v_count
    from public.saweria_donations d
    where d.currency = 'IDR'
      and (cfg.starts_at is null or d.donated_at >= cfg.starts_at)
      and (case when cfg.use_gross then d.amount_raw else d.amount_net end) > 0;

    -- Pakai `floor` agar 100% hanya tampil ketika total benar-benar mencapai target.
    v_percent := least(
      100::numeric,
      greatest(0::numeric, floor((v_total::numeric / cfg.target_idr::numeric) * 100))
    )::integer;

    select coalesce(
      jsonb_agg(
        jsonb_build_object(
          'key', s.elem ->> 'key',
          'position_pct', least(
            100::numeric,
            greatest(
              0::numeric,
              round(((s.elem ->> 'threshold_idr')::numeric / cfg.target_idr::numeric) * 100)
            )
          )::integer,
          'reached', v_total >= (s.elem ->> 'threshold_idr')::bigint
        )
        order by s.ord
      ),
      '[]'::jsonb
    )
    into v_steps
    from jsonb_array_elements(cfg.steps) with ordinality as s(elem, ord);

    insert into public.support_milestone_public (slug, percent, support_count, steps, updated_at)
    values (cfg.slug, v_percent, v_count, v_steps, now())
    on conflict (slug) do update
      set percent = excluded.percent,
          support_count = excluded.support_count,
          steps = excluded.steps,
          updated_at = excluded.updated_at
      where public.support_milestone_public.percent is distinct from excluded.percent
         or public.support_milestone_public.support_count is distinct from excluded.support_count
         or public.support_milestone_public.steps is distinct from excluded.steps;
  end loop;
end;
$$;

revoke all on function public.refresh_support_milestones() from public, anon, authenticated;

-- 5. Trigger pembungkus: galat ditelan agar pembaruan milestone tidak pernah menggagalkan webhook Saweria.
create or replace function public.on_support_milestone_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.refresh_support_milestones();
  exception when others then
    null;
  end;
  return null;
end;
$$;

revoke all on function public.on_support_milestone_change() from public, anon, authenticated;

drop trigger if exists saweria_donations_refresh_milestone on public.saweria_donations;
create trigger saweria_donations_refresh_milestone
  after insert or update or delete on public.saweria_donations
  for each statement execute function public.on_support_milestone_change();

drop trigger if exists support_milestone_config_refresh on public.support_milestone_config;
create trigger support_milestone_config_refresh
  after insert or update on public.support_milestone_config
  for each statement execute function public.on_support_milestone_change();

-- 6. RPC khusus admin untuk mencatat dukungan manual (source = 'manual').
create or replace function public.admin_add_manual_donation(
  p_amount_idr integer,
  p_supporter_label text default 'Anonim',
  p_message text default '',
  p_donated_at timestamptz default now(),
  p_reference text default null
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ref text := nullif(btrim(coalesce(p_reference, '')), '');
  v_saweria_id text;
  v_label text := coalesce(nullif(left(btrim(coalesce(p_supporter_label, '')), 80), ''), 'Anonim');
  v_message text := left(btrim(coalesce(p_message, '')), 500);
  v_id bigint;
begin
  perform public._admin_assert();

  if p_amount_idr is null or p_amount_idr <= 0 or p_amount_idr > 2147483647 then
    raise exception 'p_amount_idr must be between 1 and 2147483647' using errcode = '22023';
  end if;

  v_saweria_id := case
    when v_ref is not null then 'manual:' || left(v_ref, 113)
    else 'manual:' || gen_random_uuid()::text
  end;

  insert into public.saweria_donations (
    saweria_id,
    supporter_label,
    amount_raw,
    amount_net,
    currency,
    message,
    donated_at,
    source
  )
  values (
    v_saweria_id,
    v_label,
    p_amount_idr,
    p_amount_idr,
    'IDR',
    v_message,
    coalesce(p_donated_at, now()),
    'manual'
  )
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.admin_add_manual_donation(integer, text, text, timestamptz, text) from public, anon;
grant execute on function public.admin_add_manual_donation(integer, text, text, timestamptz, text) to authenticated;

-- 7. Daftarkan tabel publik (bukan config!) ke publikasi Supabase Realtime secara aman.
do $$
begin
  if exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_catalog.pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'support_milestone_public'
     ) then
    alter publication supabase_realtime add table public.support_milestone_public;
  end if;
end
$$;

-- 8. Isi awal target "mobile" dan hitung ulang dari riwayat dukungan IDR yang sudah ada.
insert into public.support_milestone_config (slug, target_idr, use_gross, starts_at, steps)
values (
  'mobile',
  3500000,
  true,
  null,
  '[{"key":"android","threshold_idr":750000},{"key":"iphone","threshold_idr":3500000}]'::jsonb
)
on conflict (slug) do nothing;

select public.refresh_support_milestones();
