-- Pembaruan RPC Dashboard Admin & performa konversi (idempoten, aman dijalankan ulang):
-- 1. Petakan Paw N2 yang masih terkunci (paw-169..264: Shizuoka, Yokohama, Tokyo, Sendai) di helper kota/level
--    agar tidak lagi masuk ke bucket Nagoya/N3, serta pisahkan nomor Paw > 264 ke 'unknown'/'Lainnya'.
-- 2. Tambahkan level N2 (kosakata, tatabahasa, membaca, mendengar) ke `admin_dash_latsol` sambil menjaga
--    pengerasan keamanan dari 20261217120000_security_hardening.sql.
-- 3. Terapkan `admin_dash_buku_paw` dari 20261215120000_dashboard_admin_data_fixes.sql (belum dipasang di prod)
--    dengan perbaikan `topPawCount` menjadi 0 (bukan NULL) saat belum ada unduhan pada rentang waktu.
-- 4. Ganti `public._safe_bigint` dari blok EXCEPTION PL/pgSQL (membuat subtransaksi per baris) menjadi SQL murni
--    dengan validasi regex dan batas int8 (tanpa overflow).
-- 5. Tambah indeks komposit `(user_id, created_at desc)` pada `content_reports` dan `buku_paw_downloads`
--    untuk mempercepat trigger rate-limit per pengguna dan kaskade `delete_account()`.

-- 1. Helper pemetaan Paw -> kota & level (v13: 24 Paw/kota, 168 Paw aktif + 96 Paw N2 terkunci).
create or replace function public._admin_paw_city_id(
  p_paw_num integer,
  p_content_version integer default 13
)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when coalesce(p_paw_num, 0) <= 0 then 'kana'
    when coalesce(p_content_version, 13) >= 13 then
      case
        when p_paw_num <= 24 then 'fukuoka'
        when p_paw_num <= 48 then 'hiroshima'
        when p_paw_num <= 72 then 'okayama'
        when p_paw_num <= 96 then 'kobe'
        when p_paw_num <= 120 then 'osaka'
        when p_paw_num <= 144 then 'kyoto'
        when p_paw_num <= 168 then 'nagoya'
        when p_paw_num <= 192 then 'shizuoka'
        when p_paw_num <= 216 then 'yokohama'
        when p_paw_num <= 240 then 'tokyo'
        when p_paw_num <= 264 then 'sendai'
        else 'unknown'
      end
    else
      case
        when p_paw_num <= 18 then 'fukuoka'
        when p_paw_num <= 36 then 'hiroshima'
        when p_paw_num <= 60 then 'okayama'
        when p_paw_num <= 84 then 'kobe'
        when p_paw_num <= 108 then 'osaka'
        when p_paw_num <= 132 then 'kyoto'
        when p_paw_num <= 156 then 'nagoya'
        else 'unknown'
      end
  end;
$$;

create or replace function public._admin_paw_city_name(p_city_id text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case p_city_id
    when 'kana' then 'Kana'
    when 'fukuoka' then 'Fukuoka'
    when 'hiroshima' then 'Hiroshima'
    when 'okayama' then 'Okayama'
    when 'kobe' then 'Kobe'
    when 'osaka' then 'Osaka'
    when 'kyoto' then 'Kyoto'
    when 'nagoya' then 'Nagoya'
    when 'shizuoka' then 'Shizuoka'
    when 'yokohama' then 'Yokohama'
    when 'tokyo' then 'Tokyo'
    when 'sendai' then 'Sendai'
    else 'Lainnya'
  end;
$$;

create or replace function public._admin_paw_level(p_city_id text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_city_id = 'kana' then 'Kana'
    when p_city_id in ('fukuoka', 'hiroshima') then 'N5'
    when p_city_id in ('okayama', 'kobe') then 'N4'
    when p_city_id in ('osaka', 'kyoto', 'nagoya') then 'N3'
    when p_city_id in ('shizuoka', 'yokohama', 'tokyo', 'sendai') then 'N2'
    else 'Lainnya'
  end;
$$;

revoke all on function public._admin_paw_city_id(integer, integer) from public, anon, authenticated;
revoke all on function public._admin_paw_city_name(text) from public, anon, authenticated;
revoke all on function public._admin_paw_level(text) from public, anon, authenticated;

-- 2. Konversi bigint aman tanpa subtransaksi EXCEPTION.
create or replace function public._safe_bigint(p text)
returns bigint
language sql
immutable
set search_path = ''
as $$
  select case
    when s.trimmed is null then null::bigint
    when s.trimmed !~ '^[+-]?[0-9]+$' then null::bigint
    when pg_catalog.char_length(pg_catalog.ltrim(pg_catalog.ltrim(s.trimmed, '+-'), '0')) > 19 then null::bigint
    when s.trimmed::numeric < '-9223372036854775808'::numeric
      or s.trimmed::numeric > '9223372036854775807'::numeric then null::bigint
    else s.trimmed::bigint
  end
  from (
    select case
      when p is null or pg_catalog.char_length(p) > 256 then null::text
      else pg_catalog.btrim(p, E' \t\n\r\f\013')
    end as trimmed
  ) as s;
$$;

revoke all on function public._safe_bigint(text) from public, anon, authenticated;

-- 3. Latsol: sertakan N2 di filter regex dan katalog, tetap kecualikan akun admin dan pakai safe-cast.
create or replace function public.admin_dash_latsol(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := public._admin_clamp_days(p_days);
  v_cutoff_ms bigint := (extract(epoch from (now() - make_interval(days => v_days))) * 1000)::bigint;
begin
  perform public._admin_assert();

  return (
    with raw_attempts as (
      select
        pg.user_id,
        upper(substring(u.key from '^latsol-(n[2345])-')) as level,
        substring(u.key from '^latsol-n[2345]-(kosakata|tatabahasa|membaca|mendengar)$') as kind,
        v.ratio,
        v.at_ms
      from public.progress pg
      cross join lateral jsonb_each(
        case when jsonb_typeof(pg.units) = 'object' then pg.units else '{}'::jsonb end
      ) as u
      cross join lateral jsonb_array_elements(
        case when jsonb_typeof(u.value -> 'attempts') = 'array' then u.value -> 'attempts' else '[]'::jsonb end
      ) as att
      cross join lateral (
        select
          public._safe_numeric(att ->> 'ratio') as ratio,
          coalesce(public._safe_bigint(att ->> 'at'), 0) as at_ms
      ) as v
      where not exists (select 1 from public.admins a where a.user_id = pg.user_id)
        and u.key ~ '^latsol-n[2345]-(kosakata|tatabahasa|membaca|mendengar)$'
        and v.at_ms >= v_cutoff_ms
        and v.ratio is not null
        and v.ratio between 0 and 1
    ),
    catalog (ord, level, kind) as (
      values
        (1,  'N5', 'kosakata'),
        (2,  'N5', 'tatabahasa'),
        (3,  'N5', 'membaca'),
        (4,  'N5', 'mendengar'),
        (5,  'N4', 'kosakata'),
        (6,  'N4', 'tatabahasa'),
        (7,  'N4', 'membaca'),
        (8,  'N4', 'mendengar'),
        (9,  'N3', 'kosakata'),
        (10, 'N3', 'tatabahasa'),
        (11, 'N3', 'membaca'),
        (12, 'N3', 'mendengar'),
        (13, 'N2', 'kosakata'),
        (14, 'N2', 'tatabahasa'),
        (15, 'N2', 'membaca'),
        (16, 'N2', 'mendengar')
    ),
    grouped as (
      select
        level,
        kind,
        count(*)::int as attempts,
        count(distinct user_id)::int as unique_accounts,
        coalesce(round(avg(ratio) * 100.0, 1), 0) as avg_score_pct,
        count(*) filter (where ratio < 0.6)::int as low_score_count
      from raw_attempts
      group by level, kind
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalAttempts', (select count(*)::int from raw_attempts),
      'uniqueAccounts', (select count(distinct user_id)::int from raw_attempts),
      'avgScorePct', (select coalesce(round(avg(ratio) * 100.0, 1), 0) from raw_attempts),
      'byLevelType', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'level', c.level,
            'type', c.kind,
            'attempts', coalesce(g.attempts, 0),
            'uniqueAccounts', coalesce(g.unique_accounts, 0),
            'avgScorePct', coalesce(g.avg_score_pct, 0),
            'lowScoreCount', coalesce(g.low_score_count, 0)
          )
          order by c.ord
        ), '[]'::jsonb)
        from catalog c
        left join grouped g on g.level = c.level and g.kind = c.kind
      )
    )
  );
end;
$$;

revoke all on function public.admin_dash_latsol(integer) from public, anon;
grant execute on function public.admin_dash_latsol(integer) to authenticated;

-- 4. Buku Paw: gabungkan pembaruan 20261215120000 (helper kota/level v13+N2 & kecualikan admin),
--    perbaiki `topPawCount` agar mengembalikan 0 saat kosong, dan pertahankan grant/revoke eksplisit.
create or replace function public.admin_dash_buku_paw(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := public._admin_clamp_days(p_days);
begin
  perform public._admin_assert();

  return (
    with in_range as (
      select
        d.paw_id,
        nullif(substring(d.paw_id from '^paw-(\d{2,3})$'), '')::int as paw_num,
        d.user_id,
        d.created_at
      from public.buku_paw_downloads d
      where d.created_at >= now() - make_interval(days => v_days)
        and not exists (select 1 from public.admins a where a.user_id = d.user_id)
    ),
    grouped as (
      select
        paw_id,
        paw_num,
        count(*)::int as downloads,
        count(distinct user_id)::int as unique_accounts,
        max(created_at) as last_downloaded_at
      from in_range
      group by paw_id, paw_num
    ),
    top_paw as (
      select paw_id, downloads
      from grouped
      order by downloads desc, paw_num asc nulls last
      limit 1
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalDownloads', (select count(*)::int from in_range),
      'uniqueAccounts', (select count(distinct user_id)::int from in_range),
      'topPawId', (select paw_id from top_paw),
      'topPawCount', coalesce((select downloads from top_paw), 0),
      'byPaw', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'pawId', g.paw_id,
            'pawNum', g.paw_num,
            'cityName', public._admin_paw_city_name(public._admin_paw_city_id(g.paw_num, 13)),
            'level', public._admin_paw_level(public._admin_paw_city_id(g.paw_num, 13)),
            'downloads', g.downloads,
            'uniqueAccounts', g.unique_accounts,
            'lastDownloadedAt', g.last_downloaded_at
          )
          order by g.downloads desc, g.paw_num asc nulls last
        ), '[]'::jsonb)
        from grouped g
      )
    )
  );
end;
$$;

revoke all on function public.admin_dash_buku_paw(integer) from public, anon;
grant execute on function public.admin_dash_buku_paw(integer) to authenticated;

-- 5. Indeks per pengguna untuk trigger rate-limit dan kaskade hapus akun (ON DELETE CASCADE).
create index if not exists content_reports_user_created_idx
  on public.content_reports (user_id, created_at desc);
create index if not exists buku_paw_downloads_user_created_idx
  on public.buku_paw_downloads (user_id, created_at desc);
