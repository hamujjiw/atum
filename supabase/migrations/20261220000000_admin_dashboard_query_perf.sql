-- Optimasi performa RPC Dashboard Admin & hapus seluruh subtransaksi EXCEPTION PL/pgSQL (idempoten):
-- 1. Ganti `_safe_date`, `_safe_numeric`, dan `_safe_ms_timestamp` dari PL/pgSQL EXCEPTION menjadi SQL murni
--    IMMUTABLE (zero subtransaksi) sambil memastikan `_safe_bigint` juga SQL murni.
-- 2. Tambah indeks `srs (updated_at desc)` dan `progress (updated_at desc)` untuk memangkas sequential scan
--    pada rentang 7 / 30 / 90 hari.
-- 3. Tulis ulang `admin_dash_progress`:
--    - Hapus duplikasi kolom JSONB `history`/`lessons` pada CTE `non_admin` dan `p`.
--    - Gabungkan agregasi `history` per pengguna langsung menjadi `max_day` (tanpa subkueri berkorelasi O(N^2)).
--    - Saring kunci `^paw-` sebelum konversi `completedAt`/`sessionsDone` dan ringkas 5 langkah menjadi 1 baris per Paw.
--    - Ganti subkueri berkorelasi `stopped_paw` (O(S * E)) menjadi `DISTINCT ON` + hash join.
--    - Pindai `public.srs` satu kali (bukan 3x UNION ALL), lewati kartu 0/0, pakai jalur cepat CASE tanpa memanggil
--      fungsi non-inline pada baris normal, dan terapkan `LIMIT 100` sebelum pencocokan `content_reports`.
-- 4. Optimasi serupa pada `admin_dash_overview` (1x agregasi metrik per akun pengganti 3x self-join `active`),
--    `admin_dash_latsol` (saring kunci latsol sebelum `jsonb_array_elements`), dan `admin_retention`.

-- ============================================================================
-- 1. Helper safe-cast SQL murni IMMUTABLE (tanpa blok EXCEPTION / subtransaksi)
-- ============================================================================

create or replace function public._safe_date(p text)
returns date
language sql
immutable
set search_path = ''
as $$
  select case
    when v.y is null then null::date
    when v.y between 1 and 9999
      and v.m between 1 and 12
      and v.d >= 1
      and v.d <= case
        when v.m in (1, 3, 5, 7, 8, 10, 12) then 31
        when v.m in (4, 6, 9, 11) then 30
        when (v.y % 400 = 0) or (v.y % 4 = 0 and v.y % 100 <> 0) then 29
        else 28
      end
      then pg_catalog.make_date(v.y, v.m, v.d)
    else null::date
  end
  from (
    select
      case when p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(p, 1, 4)::int end as y,
      case when p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(p, 6, 2)::int end as m,
      case when p ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(p, 9, 2)::int end as d
  ) as v;
$$;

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

create or replace function public._safe_numeric(p text)
returns numeric
language sql
immutable
set search_path = ''
as $$
  select case
    when s.trimmed is null then null::numeric
    when s.trimmed !~ '^[+-]?(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][+-]?[0-9]{1,3})?$' then null::numeric
    else s.trimmed::numeric
  end
  from (
    select case
      when p is null or pg_catalog.char_length(p) > 256 then null::text
      else pg_catalog.btrim(p, E' \t\n\r\f\013')
    end as trimmed
  ) as s;
$$;

create or replace function public._safe_ms_timestamp(p text)
returns timestamptz
language sql
immutable
set search_path = ''
as $$
  select case
    when v.ms is null or v.ms < 946684800000 or v.ms > 4102444800000 then null::timestamptz
    else pg_catalog.to_timestamp((v.ms / 1000.0)::double precision)
  end
  from (select public._safe_numeric(p) as ms) as v;
$$;

revoke all on function public._safe_date(text) from public, anon, authenticated;
revoke all on function public._safe_bigint(text) from public, anon, authenticated;
revoke all on function public._safe_numeric(text) from public, anon, authenticated;
revoke all on function public._safe_ms_timestamp(text) from public, anon, authenticated;

-- ============================================================================
-- 2. Indeks pendukung kueri rentang waktu pada srs & progress
-- ============================================================================

create index if not exists srs_updated_at_idx
  on public.srs (updated_at desc);

create index if not exists progress_updated_at_idx
  on public.progress (updated_at desc);

-- ============================================================================
-- 3. Progres (`admin_dash_progress`): bebas subtransaksi & bebas O(N^2)
-- ============================================================================

create or replace function public.admin_dash_progress(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := public._admin_clamp_days(p_days);
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
  v_cutoff_ts timestamptz := now() - make_interval(days => v_days);
  v_cutoff_ms bigint := (extract(epoch from v_cutoff_ts) * 1000)::bigint;
begin
  perform public._admin_assert();

  return (
    with non_admin as (
      select
        pr.id,
        (pr.created_at at time zone 'Asia/Jakarta')::date as cohort,
        coalesce(pr.content_version, 13) as content_version
      from public.profiles pr
      where not exists (select 1 from public.admins a where a.user_id = pr.id)
    ),
    user_history_max as (
      select
        pr.id as user_id,
        max(d.day) as max_day
      from public.profiles pr
      cross join lateral (
        select e.key, e.value
        from jsonb_each(
          case when jsonb_typeof(pr.history) = 'object' then pr.history else '{}'::jsonb end
        ) as e
        where e.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      ) as h
      cross join lateral (
        select
          case when h.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(h.key, 1, 4)::int end as y,
          case when h.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(h.key, 6, 2)::int end as m,
          case when h.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(h.key, 9, 2)::int end as d
      ) as parts
      cross join lateral (
        select case
          when parts.y between 1 and 9999
            and parts.m between 1 and 12
            and parts.d >= 1
            and parts.d <= case
              when parts.m in (1, 3, 5, 7, 8, 10, 12) then 31
              when parts.m in (4, 6, 9, 11) then 30
              when (parts.y % 400 = 0) or (parts.y % 4 = 0 and parts.y % 100 <> 0) then 29
              else 28
            end
            then pg_catalog.make_date(parts.y, parts.m, parts.d)
          else null::date
        end as day
      ) as d
      where not exists (select 1 from public.admins a where a.user_id = pr.id)
        and d.day is not null
        and (
          case
            when (h.value ->> 'xp') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'lessons') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'reviews') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'xp') is not null and (h.value ->> 'xp') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0 then true
            when (h.value ->> 'lessons') is not null and (h.value ->> 'lessons') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0 then true
            when (h.value ->> 'reviews') is not null and (h.value ->> 'reviews') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0 then true
            else false
          end
        )
      group by pr.id
    ),
    user_paw_summary as (
      select
        na.id as user_id,
        na.content_version,
        substring(l.key from '^(paw-[0-9]{2,3})') as paw_id,
        substring(l.key from '^paw-([0-9]{2,3})')::int as paw_num,
        bool_or(l.key ~ '^paw-[0-9]{2,3}:palm$' and c.completed_at is not null) as completed,
        max(coalesce(c.completed_at, 0::numeric)) as last_at
      from non_admin na
      join public.progress pg on pg.user_id = na.id
      cross join lateral (
        select e.key, e.value
        from jsonb_each(
          case when jsonb_typeof(pg.lessons) = 'object' then pg.lessons else '{}'::jsonb end
        ) as e
        where e.key ~ '^paw-[0-9]{2,3}($|:)'
      ) as l
      cross join lateral (
        select
          l.value ->> 'completedAt' as raw_ca,
          l.value ->> 'sessionsDone' as raw_sd
      ) as raw_v
      cross join lateral (
        select
          case
            when raw_v.raw_ca is null then null::numeric
            when raw_v.raw_ca ~ '^[0-9]{1,13}$' then
              case when raw_v.raw_ca::bigint <= 4102444800000 then raw_v.raw_ca::numeric else null::numeric end
            else (
              select case when sn.n between 0 and 4102444800000 then sn.n else null::numeric end
              from (select public._safe_numeric(raw_v.raw_ca) as n) as sn
            )
          end as completed_at
      ) as c
      where (
        case
          when c.completed_at is not null then true
          when raw_v.raw_sd ~ '^[1-9][0-9]{0,17}$' then true
          when raw_v.raw_sd is not null and raw_v.raw_sd <> '0'
            and coalesce(public._safe_bigint(raw_v.raw_sd), 0) > 0 then true
          else false
        end
      )
      group by na.id, na.content_version, 3, 4
    ),
    user_lesson_agg as (
      select
        user_id,
        max(paw_num) as max_paw,
        max(last_at) as max_completed_at
      from user_paw_summary
      group by user_id
    ),
    p as (
      select
        na.id as user_id,
        na.content_version,
        coalesce(ula.max_paw, 0) as max_paw
      from non_admin na
      left join user_history_max uhm on uhm.user_id = na.id
      left join user_lesson_agg ula on ula.user_id = na.id
      where uhm.max_day >= v_today - (v_days - 1)
         or ula.max_completed_at >= v_cutoff_ms
    ),
    city_buckets as (
      select
        public._admin_paw_city_id(max_paw, content_version) as city_id,
        count(*)::int as users
      from p
      group by 1
    ),
    city_catalog (ord, city_id, city_name, level) as (
      values
        (1, 'kana',      'Kana',      'Kana'),
        (2, 'fukuoka',   'Fukuoka',   'N5'),
        (3, 'hiroshima', 'Hiroshima', 'N5'),
        (4, 'okayama',   'Okayama',   'N4'),
        (5, 'kobe',      'Kobe',      'N4'),
        (6, 'osaka',     'Osaka',     'N3'),
        (7, 'kyoto',     'Kyoto',     'N3'),
        (8, 'nagoya',    'Nagoya',    'N3')
    ),
    last_active as (
      select
        na.id as user_id,
        greatest(
          coalesce(uhm.max_day, na.cohort),
          coalesce(
            case
              when ula.max_completed_at >= 946684800000 and ula.max_completed_at <= 4102444800000
                then (pg_catalog.to_timestamp((ula.max_completed_at / 1000.0)::double precision) at time zone 'Asia/Jakarta')::date
              else null::date
            end,
            na.cohort
          )
        ) as last_day
      from non_admin na
      left join user_history_max uhm on uhm.user_id = na.id
      left join user_lesson_agg ula on ula.user_id = na.id
    ),
    stopped as (
      select user_id
      from last_active
      where last_day < v_today - 7
        and last_day >= v_today - 7 - v_days
    ),
    stopped_paw as (
      select distinct on (s.user_id)
        s.user_id,
        ups.paw_id,
        ups.paw_num
      from stopped s
      join user_paw_summary ups
        on ups.user_id = s.user_id
       and ups.content_version >= 13
      order by s.user_id, ups.last_at desc, ups.paw_num desc
    ),
    paw_stats as (
      select
        paw_id,
        paw_num,
        count(*)::int as reached_users,
        count(*) filter (where completed)::int as completed_users
      from user_paw_summary
      where content_version >= 13
      group by paw_id, paw_num
    ),
    dropped_paws as (
      select
        sp.paw_id,
        sp.paw_num,
        count(*)::int as stopped_users,
        coalesce(ps.completed_users, 0) as completed_users,
        coalesce(ps.reached_users, 0) as reached_users
      from stopped_paw sp
      left join paw_stats ps on ps.paw_id = sp.paw_id
      group by sp.paw_id, sp.paw_num, ps.completed_users, ps.reached_users
      order by stopped_users desc, sp.paw_num asc
      limit 100
    ),
    srs_raw as (
      select
        src.kind,
        e.key as item_id,
        case
          when v.raw_ok is null or v.raw_ok = '0' then 0::bigint
          when v.raw_ok ~ '^[0-9]{1,7}$' then least(v.raw_ok::bigint, 1000000)
          else least(greatest(coalesce(public._safe_bigint(v.raw_ok), 0), 0), 1000000)
        end as ok_n,
        case
          when v.raw_ng is null or v.raw_ng = '0' then 0::bigint
          when v.raw_ng ~ '^[0-9]{1,7}$' then least(v.raw_ng::bigint, 1000000)
          else least(greatest(coalesce(public._safe_bigint(v.raw_ng), 0), 0), 1000000)
        end as ng_n
      from public.srs s
      cross join lateral (
        values
          ('item'::text, case when jsonb_typeof(s.items) = 'object' then s.items else '{}'::jsonb end),
          ('kata'::text, case when jsonb_typeof(s.words) = 'object' then s.words else '{}'::jsonb end),
          ('kanji'::text, case when jsonb_typeof(s.kanji) = 'object' then s.kanji else '{}'::jsonb end)
      ) as src(kind, bucket)
      cross join lateral jsonb_each(src.bucket) as e
      cross join lateral (
        select
          e.value ->> 'ok' as raw_ok,
          e.value ->> 'ng' as raw_ng,
          e.value ->> 'last' as raw_last
      ) as v
      where s.updated_at >= v_cutoff_ts
        and not exists (select 1 from public.admins a where a.user_id = s.user_id)
        and not ((v.raw_ok is null or v.raw_ok = '0') and (v.raw_ng is null or v.raw_ng = '0'))
        and (
          case
            when v.raw_last is null or v.raw_last = '0' then true
            when v.raw_last ~ '^[0-9]{1,18}$' then v.raw_last::bigint = 0 or v.raw_last::bigint >= v_cutoff_ms
            else coalesce(public._safe_bigint(v.raw_last), 0) = 0
              or coalesce(public._safe_bigint(v.raw_last), 0) >= v_cutoff_ms
          end
        )
    ),
    srs_grouped as (
      select
        sr.item_id,
        sr.kind,
        sum(sr.ok_n + sr.ng_n)::bigint as total_answers,
        sum(sr.ng_n)::bigint as wrong_answers,
        round(100.0 * sum(sr.ng_n) / nullif(sum(sr.ok_n + sr.ng_n), 0), 1) as wrong_pct
      from srs_raw sr
      group by sr.item_id, sr.kind
      having sum(sr.ok_n + sr.ng_n) >= 5 and sum(sr.ng_n) > 0
    ),
    top_hardest as (
      select
        sg.item_id,
        sg.kind,
        sg.total_answers,
        sg.wrong_answers,
        sg.wrong_pct
      from srs_grouped sg
      order by sg.wrong_pct desc, sg.wrong_answers desc
      limit 100
    ),
    recent_reports as (
      select
        question_id,
        regexp_split_to_array(question_id, '[:/]+') as parts
      from public.content_reports
      where created_at >= v_cutoff_ts
    ),
    hardest_items as (
      select
        th.item_id,
        th.kind,
        th.total_answers,
        th.wrong_answers,
        th.wrong_pct,
        (
          select count(*)::int
          from recent_reports rr
          where rr.question_id = th.item_id
             or rr.question_id = 'r-' || th.item_id
             or th.item_id = any(rr.parts)
        ) as reports
      from top_hardest th
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'learnersInRange', (select count(*)::int from p),
      'n5Learners', (select coalesce(sum(users), 0)::int from city_buckets where city_id in ('fukuoka', 'hiroshima')),
      'n4Learners', (select coalesce(sum(users), 0)::int from city_buckets where city_id in ('okayama', 'kobe')),
      'n3Learners', (select coalesce(sum(users), 0)::int from city_buckets where city_id in ('osaka', 'kyoto', 'nagoya')),
      'byCity', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'cityId', cc.city_id,
            'cityName', cc.city_name,
            'level', cc.level,
            'users', coalesce(cb.users, 0)
          )
          order by cc.ord
        ), '[]'::jsonb)
        from city_catalog cc
        left join city_buckets cb on cb.city_id = cc.city_id
      ),
      'droppedPaws', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'pawId', dp.paw_id,
            'pawNum', dp.paw_num,
            'cityName', public._admin_paw_city_name(public._admin_paw_city_id(dp.paw_num, 13)),
            'level', public._admin_paw_level(public._admin_paw_city_id(dp.paw_num, 13)),
            'stoppedUsers', dp.stopped_users,
            'completedUsers', dp.completed_users,
            'dropPct', coalesce(
              round(100.0 * dp.stopped_users / nullif(greatest(dp.reached_users, dp.stopped_users), 0), 1),
              0
            )
          )
          order by dp.stopped_users desc, dp.paw_num asc
        ), '[]'::jsonb)
        from dropped_paws dp
      ),
      'hardestItems', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'itemId', hi.item_id,
            'kind', hi.kind,
            'totalAnswers', hi.total_answers,
            'wrongAnswers', hi.wrong_answers,
            'wrongPct', hi.wrong_pct,
            'reports', hi.reports
          )
          order by hi.wrong_pct desc, hi.wrong_answers desc
        ), '[]'::jsonb)
        from hardest_items hi
      )
    )
  );
end;
$$;

revoke all on function public.admin_dash_progress(integer) from public, anon;
grant execute on function public.admin_dash_progress(integer) to authenticated;

-- ============================================================================
-- 4. Ringkasan (`admin_dash_overview`): hilangkan 3x self-join & duplikasi JSONB
-- ============================================================================

create or replace function public.admin_dash_overview(p_days integer default 30)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := public._admin_clamp_days(p_days);
  v_today date := (now() at time zone 'Asia/Jakarta')::date;
begin
  perform public._admin_assert();

  return (
    with registered as (
      select
        u.id,
        (u.created_at at time zone 'Asia/Jakarta')::date as cohort
      from auth.users u
      where not exists (select 1 from public.admins a where a.user_id = u.id)
    ),
    active as (
      select
        r.id,
        r.cohort,
        d.day
      from registered r
      join public.profiles pr on pr.id = r.id
      cross join lateral (
        select e.key, e.value
        from jsonb_each(
          case when jsonb_typeof(pr.history) = 'object' then pr.history else '{}'::jsonb end
        ) as e
        where e.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      ) as h
      cross join lateral (
        select
          case when h.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(h.key, 1, 4)::int end as y,
          case when h.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(h.key, 6, 2)::int end as m,
          case when h.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then pg_catalog.substr(h.key, 9, 2)::int end as d
      ) as parts
      cross join lateral (
        select case
          when parts.y between 1 and 9999
            and parts.m between 1 and 12
            and parts.d >= 1
            and parts.d <= case
              when parts.m in (1, 3, 5, 7, 8, 10, 12) then 31
              when parts.m in (4, 6, 9, 11) then 30
              when (parts.y % 400 = 0) or (parts.y % 4 = 0 and parts.y % 100 <> 0) then 29
              else 28
            end
            then pg_catalog.make_date(parts.y, parts.m, parts.d)
          else null::date
        end as day
      ) as d
      where d.day is not null
        and (
          case
            when (h.value ->> 'xp') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'lessons') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'reviews') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'xp') is not null and (h.value ->> 'xp') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0 then true
            when (h.value ->> 'lessons') is not null and (h.value ->> 'lessons') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0 then true
            when (h.value ->> 'reviews') is not null and (h.value ->> 'reviews') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0 then true
            else false
          end
        )
    ),
    user_metrics as (
      select
        id,
        bool_or(day = v_today) as is_dau,
        bool_or(day > v_today - 7) as is_wau,
        bool_or(day > v_today - 30) as is_mau,
        bool_or(day = cohort + 1) as r1,
        bool_or(day = cohort + 7) as r7,
        bool_or(day = cohort + 30) as r30
      from active
      group by id
    ),
    days as (
      select generate_series(v_today - (v_days - 1), v_today, interval '1 day')::date as day
    ),
    signups_by_day as (
      select cohort as day, count(*)::int as n
      from registered
      where cohort >= v_today - (v_days - 1)
      group by cohort
    ),
    active_by_day as (
      select day, count(distinct id)::int as n
      from active
      where day >= v_today - (v_days - 1)
      group by day
    ),
    weekly as (
      select
        date_trunc('week', r.cohort::timestamp)::date as week,
        count(*)::int as accounts,
        count(*) filter (where r.cohort <= v_today - 1)::int as d1_eligible,
        count(*) filter (where um.r1)::int as d1_returned,
        count(*) filter (where r.cohort <= v_today - 7)::int as d7_eligible,
        count(*) filter (where um.r7)::int as d7_returned,
        count(*) filter (where r.cohort <= v_today - 30)::int as d30_eligible,
        count(*) filter (where um.r30)::int as d30_returned
      from registered r
      left join user_metrics um on um.id = r.id
      where r.cohort >= v_today - (v_days - 1)
      group by 1
    ),
    global_counts as (
      select
        count(*)::int as total_accounts,
        count(*) filter (where cohort >= v_today - (v_days - 1))::int as new_signups,
        count(*) filter (where cohort <= v_today - 1)::int as d1_eligible,
        count(*) filter (where cohort <= v_today - 7)::int as d7_eligible,
        count(*) filter (where cohort <= v_today - 30)::int as d30_eligible
      from registered
    ),
    active_counts as (
      select
        count(*) filter (where is_dau)::int as dau,
        count(*) filter (where is_wau)::int as wau,
        count(*) filter (where is_mau)::int as mau,
        count(*) filter (where r1)::int as d1_returned,
        count(*) filter (where r7)::int as d7_returned,
        count(*) filter (where r30)::int as d30_returned
      from user_metrics
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalAccounts', gc.total_accounts,
      'newSignups', gc.new_signups,
      'dau', ac.dau,
      'wau', ac.wau,
      'mau', ac.mau,
      'retention', jsonb_build_object(
        'd1', jsonb_build_object('eligible', gc.d1_eligible, 'returned', ac.d1_returned),
        'd7', jsonb_build_object('eligible', gc.d7_eligible, 'returned', ac.d7_returned),
        'd30', jsonb_build_object('eligible', gc.d30_eligible, 'returned', ac.d30_returned)
      ),
      'dailySeries', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'day', d.day,
            'signups', coalesce(s.n, 0),
            'active', coalesce(a.n, 0)
          )
          order by d.day
        ), '[]'::jsonb)
        from days d
        left join signups_by_day s on s.day = d.day
        left join active_by_day a on a.day = d.day
      ),
      'cohorts', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'week', w.week,
            'accounts', w.accounts,
            'd1Eligible', w.d1_eligible,
            'd1Returned', w.d1_returned,
            'd7Eligible', w.d7_eligible,
            'd7Returned', w.d7_returned,
            'd30Eligible', w.d30_eligible,
            'd30Returned', w.d30_returned
          )
          order by w.week desc
        ), '[]'::jsonb)
        from weekly w
      )
    )
    from global_counts gc
    cross join active_counts ac
  );
end;
$$;

revoke all on function public.admin_dash_overview(integer) from public, anon;
grant execute on function public.admin_dash_overview(integer) to authenticated;

-- ============================================================================
-- 5. Latsol (`admin_dash_latsol`): saring kunci latsol sebelum buka array attempts
-- ============================================================================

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
      cross join lateral (
        select e.key, e.value
        from jsonb_each(
          case when jsonb_typeof(pg.units) = 'object' then pg.units else '{}'::jsonb end
        ) as e
        where e.key ~ '^latsol-n[2345]-(kosakata|tatabahasa|membaca|mendengar)$'
      ) as u
      cross join lateral jsonb_array_elements(
        case when jsonb_typeof(u.value -> 'attempts') = 'array' then u.value -> 'attempts' else '[]'::jsonb end
      ) as att
      cross join lateral (
        select
          att ->> 'ratio' as raw_ratio,
          att ->> 'at' as raw_at
      ) as raw_v
      cross join lateral (
        select
          public._safe_numeric(raw_v.raw_ratio) as ratio,
          case
            when raw_v.raw_at is null or raw_v.raw_at = '0' then 0::bigint
            when raw_v.raw_at ~ '^[0-9]{1,18}$' then raw_v.raw_at::bigint
            else coalesce(public._safe_bigint(raw_v.raw_at), 0)
          end as at_ms
      ) as v
      where not exists (select 1 from public.admins a where a.user_id = pg.user_id)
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

-- ============================================================================
-- 6. Retensi (`admin_retention`): hilangkan subkueri berkorelasi `last_lesson`
-- ============================================================================

create or replace function public.admin_retention()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins where user_id = (select auth.uid())) then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  return (
    with p as (
      select id, (created_at at time zone 'UTC')::date as cohort
      from public.profiles
    ),
    active as (
      select pr.id, (pr.created_at at time zone 'UTC')::date as cohort, d.day
      from public.profiles pr
      cross join lateral (
        select e.key, e.value
        from jsonb_each(
          case when jsonb_typeof(pr.history) = 'object' then pr.history else '{}'::jsonb end
        ) as e
        where e.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
      ) as h
      cross join lateral (select public._safe_date(h.key) as day) as d
      where d.day is not null
        and (
          case
            when (h.value ->> 'xp') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'lessons') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'reviews') ~ '^[1-9][0-9]{0,17}$' then true
            when (h.value ->> 'xp') is not null and (h.value ->> 'xp') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0 then true
            when (h.value ->> 'lessons') is not null and (h.value ->> 'lessons') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0 then true
            when (h.value ->> 'reviews') is not null and (h.value ->> 'reviews') <> '0'
              and coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0 then true
            else false
          end
        )
    ),
    user_metrics as (
      select
        id,
        max(day) as last_day,
        bool_or(day = current_date) as is_dau,
        bool_or(day > current_date - 7) as is_wau,
        bool_or(day > current_date - 30) as is_mau,
        bool_or(day = cohort + 1) as r1,
        bool_or(day = cohort + 7) as r7,
        bool_or(day = cohort + 30) as r30
      from active
      group by id
    ),
    stopped as (
      select p.id
      from p
      left join user_metrics um on um.id = p.id
      where coalesce(um.last_day, p.cohort) < current_date - 7
    ),
    stopped_last_lesson as (
      select distinct on (s.id)
        s.id,
        l.key as lesson
      from stopped s
      join public.progress g on g.user_id = s.id
      cross join lateral jsonb_each(
        case when jsonb_typeof(g.lessons) = 'object' then g.lessons else '{}'::jsonb end
      ) as l
      cross join lateral (select l.value ->> 'completedAt' as raw_ca) as raw_v
      cross join lateral (
        select
          case
            when raw_v.raw_ca is null then null::numeric
            when raw_v.raw_ca ~ '^[0-9]{1,13}$' then
              case when raw_v.raw_ca::bigint <= 4102444800000 then raw_v.raw_ca::numeric else null::numeric end
            else (
              select case when sn.n between 0 and 4102444800000 then sn.n else null::numeric end
              from (select public._safe_numeric(raw_v.raw_ca) as n) as sn
            )
          end as completed_at
      ) as c
      where c.completed_at is not null
      order by s.id, c.completed_at desc
    ),
    last_lesson as (
      select s.id, sll.lesson
      from stopped s
      left join stopped_last_lesson sll on sll.id = s.id
    )
    select jsonb_build_object(
      'generated', now(),
      'accounts', (select count(*) from p),
      'signups', (
        select coalesce(jsonb_agg(jsonb_build_object('day', d.day, 'count', d.n) order by d.day), '[]'::jsonb)
        from (
          select cohort as day, count(*) as n
          from p
          where cohort >= current_date - 29
          group by cohort
        ) d
      ),
      'retention', jsonb_build_object(
        'd1', jsonb_build_object(
          'eligible', (select count(*) from p where cohort <= current_date - 1),
          'returned', (select count(*) filter (where r1) from user_metrics)
        ),
        'd7', jsonb_build_object(
          'eligible', (select count(*) from p where cohort <= current_date - 7),
          'returned', (select count(*) filter (where r7) from user_metrics)
        ),
        'd30', jsonb_build_object(
          'eligible', (select count(*) from p where cohort <= current_date - 30),
          'returned', (select count(*) filter (where r30) from user_metrics)
        )
      ),
      'dau', (select count(*) filter (where is_dau) from user_metrics),
      'wau', (select count(*) filter (where is_wau) from user_metrics),
      'mau', (select count(*) filter (where is_mau) from user_metrics),
      'stopped', (select count(*) from stopped),
      'stoppedAt', (
        select coalesce(jsonb_agg(jsonb_build_object('lesson', t.lesson, 'count', t.n) order by t.n desc), '[]'::jsonb)
        from (
          select coalesce(lesson, '(belum ada pelajaran)') as lesson, count(*) as n
          from last_lesson
          group by 1
          order by n desc
          limit 15
        ) t
      )
    )
  );
end;
$$;

revoke all on function public.admin_retention() from public, anon;
grant execute on function public.admin_retention() to authenticated;
