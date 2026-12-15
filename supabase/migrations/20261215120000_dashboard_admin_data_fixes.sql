-- Perbaikan akurasi data & sinkronisasi RPC Dashboard Admin (dashboard.atum.pet):
-- 1. Menyelaraskan batas kota & level ke kurikulum v13 (24 Paw/kota, 168 Paw) dengan fallback akun v12.
-- 2. Menyelaraskan definisi Paw selesai ke langkah `palm`, memisahkan akun admin, dan memakai aktivitas belajar nyata.
-- 3. Menyamakan zona waktu Ringkasan & Progres ke Asia/Jakarta (WIB) agar cocok dengan profiles.history.
-- 4. Menyelaraskan drop-off, soal tersulit SRS, dan pencocokan laporan soal dengan filter rentang hari.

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
        else 'nagoya'
      end
    else
      case
        when p_paw_num <= 18 then 'fukuoka'
        when p_paw_num <= 36 then 'hiroshima'
        when p_paw_num <= 60 then 'okayama'
        when p_paw_num <= 84 then 'kobe'
        when p_paw_num <= 108 then 'osaka'
        when p_paw_num <= 132 then 'kyoto'
        else 'nagoya'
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
    else 'Nagoya'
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
    else 'N3'
  end;
$$;

revoke all on function public._admin_paw_city_id(integer, integer) from public, anon, authenticated;
revoke all on function public._admin_paw_city_name(text) from public, anon, authenticated;
revoke all on function public._admin_paw_level(text) from public, anon, authenticated;

-- 1. Ringkasan: samakan ke zona waktu WIB (Asia/Jakarta), hitung total pengguna terdaftar dari auth.users,
-- dan kecualikan akun admin.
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
    p as (
      select
        r.id,
        r.cohort,
        pr.history
      from registered r
      left join public.profiles pr on pr.id = r.id
    ),
    active as (
      select p.id, p.cohort, (h.key)::date as day
      from p, jsonb_each(coalesce(p.history, '{}'::jsonb)) as h
      where h.key ~ '^\d{4}-\d{2}-\d{2}$'
        and (
          coalesce((h.value ->> 'xp')::int, 0) > 0
          or coalesce((h.value ->> 'lessons')::int, 0) + coalesce((h.value ->> 'reviews')::int, 0) > 0
        )
    ),
    days as (
      select generate_series(v_today - (v_days - 1), v_today, interval '1 day')::date as day
    ),
    signups_by_day as (
      select cohort as day, count(*)::int as n
      from p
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
        date_trunc('week', p.cohort::timestamp)::date as week,
        count(*)::int as accounts,
        count(*) filter (where p.cohort <= v_today - 1)::int as d1_eligible,
        count(distinct a1.id)::int as d1_returned,
        count(*) filter (where p.cohort <= v_today - 7)::int as d7_eligible,
        count(distinct a7.id)::int as d7_returned,
        count(*) filter (where p.cohort <= v_today - 30)::int as d30_eligible,
        count(distinct a30.id)::int as d30_returned
      from p
      left join active a1 on a1.id = p.id and a1.day = p.cohort + 1
      left join active a7 on a7.id = p.id and a7.day = p.cohort + 7
      left join active a30 on a30.id = p.id and a30.day = p.cohort + 30
      where p.cohort >= v_today - (v_days - 1)
      group by 1
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalAccounts', (select count(*)::int from p),
      'newSignups', (select count(*)::int from p where cohort >= v_today - (v_days - 1)),
      'dau', (select count(distinct id)::int from active where day = v_today),
      'wau', (select count(distinct id)::int from active where day > v_today - 7),
      'mau', (select count(distinct id)::int from active where day > v_today - 30),
      'retention', (
        select jsonb_object_agg(
          'd' || n,
          jsonb_build_object(
            'eligible', (select count(*)::int from p where cohort <= v_today - n),
            'returned', (select count(distinct id)::int from active where day = cohort + n)
          )
        )
        from unnest(array[1, 7, 30]) as n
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
  );
end;
$$;

-- 3. Progres: batas v13 (24 Paw/kota) + fallback v12, selesai berdasarkan `palm`, aktivitas belajar nyata,
-- pengecualian admin, drop-off mengikuti filter rentang hari, dan SRS/laporan tersaring rentang waktu.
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
  v_cutoff_ms bigint := (extract(epoch from (now() - make_interval(days => v_days))) * 1000)::bigint;
begin
  perform public._admin_assert();

  return (
    with non_admin as (
      select
        pr.id,
        (pr.created_at at time zone 'Asia/Jakarta')::date as cohort,
        coalesce(pr.content_version, 13) as content_version,
        coalesce(pr.history, '{}'::jsonb) as history,
        coalesce(pg.lessons, '{}'::jsonb) as lessons
      from public.profiles pr
      left join public.progress pg on pg.user_id = pr.id
      where not exists (select 1 from public.admins a where a.user_id = pr.id)
    ),
    active_history as (
      select
        na.id as user_id,
        (h.key)::date as day
      from non_admin na
      cross join lateral jsonb_each(na.history) as h
      where h.key ~ '^\d{4}-\d{2}-\d{2}$'
        and (
          coalesce((h.value ->> 'xp')::int, 0) > 0
          or coalesce((h.value ->> 'lessons')::int, 0) + coalesce((h.value ->> 'reviews')::int, 0) > 0
        )
    ),
    all_paw_steps as (
      select
        na.id as user_id,
        na.content_version,
        substring(l.key from '^(paw-\d{2,3})') as paw_id,
        substring(l.key from '^paw-(\d{2,3})')::int as paw_num,
        (l.key ~ '^paw-\d{2,3}:palm$' and (l.value ->> 'completedAt') is not null) as palm_completed,
        coalesce((l.value ->> 'completedAt')::numeric, 0) as completed_at
      from non_admin na
      cross join lateral jsonb_each(na.lessons) as l
      where l.key ~ '^paw-\d{2,3}($|:)'
        and (
          (l.value ->> 'completedAt') is not null
          or coalesce((l.value ->> 'sessionsDone')::int, 0) > 0
        )
    ),
    recent_lesson_users as (
      select distinct user_id
      from all_paw_steps
      where completed_at >= v_cutoff_ms
    ),
    p as (
      select na.*
      from non_admin na
      where exists (
        select 1 from active_history ah
        where ah.user_id = na.id and ah.day >= v_today - (v_days - 1)
      )
      or exists (
        select 1 from recent_lesson_users rlu
        where rlu.user_id = na.id
      )
    ),
    user_furthest as (
      select
        p.id as user_id,
        p.content_version,
        coalesce(max(aps.paw_num), 0) as max_paw
      from p
      left join all_paw_steps aps on aps.user_id = p.id
      group by p.id, p.content_version
    ),
    city_buckets as (
      select
        public._admin_paw_city_id(max_paw, content_version) as city_id,
        count(*)::int as users
      from user_furthest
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
    last_lesson_day as (
      select
        user_id,
        (to_timestamp(max(completed_at)::double precision / 1000.0) at time zone 'Asia/Jakarta')::date as last_day
      from all_paw_steps
      where completed_at > 0
      group by user_id
    ),
    last_active as (
      select
        na.id as user_id,
        greatest(
          coalesce((select max(ah.day) from active_history ah where ah.user_id = na.id), na.cohort),
          coalesce(lld.last_day, na.cohort)
        ) as last_day
      from non_admin na
      left join last_lesson_day lld on lld.user_id = na.id
    ),
    stopped as (
      select user_id
      from last_active
      where last_day < v_today - 7
        and last_day >= v_today - 7 - v_days
    ),
    all_paw_entries as (
      select
        user_id,
        paw_id,
        paw_num,
        bool_or(palm_completed) as completed,
        max(completed_at) as last_at
      from all_paw_steps
      where content_version >= 13
      group by user_id, paw_id, paw_num
    ),
    stopped_paw as (
      select
        s.user_id,
        (
          select ape.paw_id
          from all_paw_entries ape
          where ape.user_id = s.user_id
          order by ape.last_at desc, ape.paw_num desc
          limit 1
        ) as paw_id
      from stopped s
    ),
    paw_stats as (
      select
        paw_id,
        paw_num,
        count(*)::int as reached_users,
        count(*) filter (where completed)::int as completed_users
      from all_paw_entries
      group by paw_id, paw_num
    ),
    dropped_paws as (
      select
        sp.paw_id,
        substring(sp.paw_id from '^paw-(\d{2,3})')::int as paw_num,
        count(*)::int as stopped_users,
        coalesce(ps.completed_users, 0) as completed_users,
        coalesce(ps.reached_users, 0) as reached_users
      from stopped_paw sp
      left join paw_stats ps on ps.paw_id = sp.paw_id
      where sp.paw_id is not null
      group by sp.paw_id, 2, ps.completed_users, ps.reached_users
      order by stopped_users desc, paw_num asc
      limit 100
    ),
    srs_raw as (
      select 'item' as kind, e.key as item_id,
        coalesce((e.value ->> 'ok')::int, 0) as ok_n,
        coalesce((e.value ->> 'ng')::int, 0) as ng_n
      from public.srs s
      cross join lateral jsonb_each(coalesce(s.items, '{}'::jsonb)) as e
      where s.updated_at >= now() - make_interval(days => v_days)
        and not exists (select 1 from public.admins a where a.user_id = s.user_id)
        and (
          coalesce((e.value ->> 'last')::bigint, 0) = 0
          or coalesce((e.value ->> 'last')::bigint, 0) >= v_cutoff_ms
        )
      union all
      select 'kata' as kind, e.key as item_id,
        coalesce((e.value ->> 'ok')::int, 0) as ok_n,
        coalesce((e.value ->> 'ng')::int, 0) as ng_n
      from public.srs s
      cross join lateral jsonb_each(coalesce(s.words, '{}'::jsonb)) as e
      where s.updated_at >= now() - make_interval(days => v_days)
        and not exists (select 1 from public.admins a where a.user_id = s.user_id)
        and (
          coalesce((e.value ->> 'last')::bigint, 0) = 0
          or coalesce((e.value ->> 'last')::bigint, 0) >= v_cutoff_ms
        )
      union all
      select 'kanji' as kind, e.key as item_id,
        coalesce((e.value ->> 'ok')::int, 0) as ok_n,
        coalesce((e.value ->> 'ng')::int, 0) as ng_n
      from public.srs s
      cross join lateral jsonb_each(coalesce(s.kanji, '{}'::jsonb)) as e
      where s.updated_at >= now() - make_interval(days => v_days)
        and not exists (select 1 from public.admins a where a.user_id = s.user_id)
        and (
          coalesce((e.value ->> 'last')::bigint, 0) = 0
          or coalesce((e.value ->> 'last')::bigint, 0) >= v_cutoff_ms
        )
    ),
    recent_reports as (
      select question_id
      from public.content_reports
      where created_at >= now() - make_interval(days => v_days)
    ),
    srs_grouped as (
      select
        sr.item_id,
        sr.kind,
        sum(sr.ok_n + sr.ng_n)::int as total_answers,
        sum(sr.ng_n)::int as wrong_answers,
        round(100.0 * sum(sr.ng_n) / nullif(sum(sr.ok_n + sr.ng_n), 0), 1) as wrong_pct
      from srs_raw sr
      group by sr.item_id, sr.kind
      having sum(sr.ok_n + sr.ng_n) >= 5 and sum(sr.ng_n) > 0
    ),
    hardest_items as (
      select
        sg.item_id,
        sg.kind,
        sg.total_answers,
        sg.wrong_answers,
        sg.wrong_pct,
        (
          select count(*)::int
          from recent_reports rr
          where rr.question_id = sg.item_id
             or rr.question_id = 'r-' || sg.item_id
             or sg.item_id = any(regexp_split_to_array(rr.question_id, '[:/]+'))
        ) as reports
      from srs_grouped sg
      order by sg.wrong_pct desc, sg.wrong_answers desc
      limit 100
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

-- 4. Latsol: kecualikan akun admin agar percobaan internal tidak menggeser rata-rata.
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
        upper(substring(u.key from '^latsol-(n[345])-')) as level,
        substring(u.key from '^latsol-n[345]-(kosakata|tatabahasa|membaca|mendengar)$') as kind,
        coalesce((att ->> 'ratio')::numeric, 0) as ratio,
        coalesce((att ->> 'at')::bigint, 0) as at_ms
      from public.progress pg
      cross join lateral jsonb_each(coalesce(pg.units, '{}'::jsonb)) as u
      cross join lateral jsonb_array_elements(coalesce(u.value -> 'attempts', '[]'::jsonb)) as att
      where not exists (select 1 from public.admins a where a.user_id = pg.user_id)
        and u.key ~ '^latsol-n[345]-(kosakata|tatabahasa|membaca|mendengar)$'
        and coalesce((att ->> 'at')::bigint, 0) >= v_cutoff_ms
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
        (12, 'N3', 'mendengar')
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

-- 6. Buku Paw: perbarui batas kota & level ke kurikulum v13 (24 Paw/kota) dan kecualikan akun admin.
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
        substring(d.paw_id from '^paw-(\d{2,3})')::int as paw_num,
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
      order by downloads desc, paw_num asc
      limit 1
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalDownloads', (select count(*)::int from in_range),
      'uniqueAccounts', (select count(distinct user_id)::int from in_range),
      'topPawId', (select paw_id from top_paw),
      'topPawCount', (select coalesce(downloads, 0) from top_paw),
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
          order by g.downloads desc, g.paw_num asc
        ), '[]'::jsonb)
        from grouped g
      )
    )
  );
end;
$$;
