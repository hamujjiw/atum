-- Fungsi RPC baca saja (STABLE SECURITY DEFINER) untuk 7 halaman Dashboard Admin (dashboard.atum.pet).
-- Setiap fungsi menolak pemanggil yang bukan anggota public.admins (SQLSTATE 42501), tidak mengubah atau
-- menghapus data apa pun, dan menyamarkan email langsung di SQL tanpa mengembalikan data pribadi lain.

create function public._admin_assert()
returns void
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.admins where user_id = (select auth.uid())) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
end;
$$;

create function public._admin_clamp_days(p_days integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case
    when p_days in (7, 30, 90) then p_days
    else 30
  end;
$$;

create function public._admin_mask_email(p_email text)
returns text
language sql
immutable
set search_path = ''
as $$
  select case
    when p_email is null or position('@' in p_email) <= 1 then '(tanpa email)'
    when char_length(split_part(p_email, '@', 1)) <= 2 then
      left(split_part(p_email, '@', 1), 1) || '***@' || split_part(p_email, '@', 2)
    else
      left(split_part(p_email, '@', 1), 2) || '***@' || split_part(p_email, '@', 2)
  end;
$$;

revoke all on function public._admin_assert() from public, anon, authenticated;
revoke all on function public._admin_clamp_days(integer) from public, anon, authenticated;
revoke all on function public._admin_mask_email(text) from public, anon, authenticated;

-- 1. Ringkasan: DAU, WAU, MAU, pendaftar baru, tren harian, dan retensi D1/D7/D30 + kohort mingguan.
create function public.admin_dash_overview(p_days integer default 30)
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
    with p as (
      select id, (created_at at time zone 'UTC')::date as cohort, history
      from public.profiles
    ),
    active as (
      select p.id, p.cohort, (h.key)::date as day
      from p, jsonb_each(p.history) as h
      where h.key ~ '^\d{4}-\d{2}-\d{2}$'
        and (
          coalesce((h.value ->> 'xp')::int, 0) > 0
          or coalesce((h.value ->> 'lessons')::int, 0) + coalesce((h.value ->> 'reviews')::int, 0) > 0
        )
    ),
    days as (
      select generate_series(current_date - (v_days - 1), current_date, interval '1 day')::date as day
    ),
    signups_by_day as (
      select cohort as day, count(*)::int as n
      from p
      where cohort >= current_date - (v_days - 1)
      group by cohort
    ),
    active_by_day as (
      select day, count(distinct id)::int as n
      from active
      where day >= current_date - (v_days - 1)
      group by day
    ),
    weekly as (
      select
        date_trunc('week', p.cohort::timestamp)::date as week,
        count(*)::int as accounts,
        count(*) filter (where p.cohort <= current_date - 1)::int as d1_eligible,
        count(distinct a1.id)::int as d1_returned,
        count(*) filter (where p.cohort <= current_date - 7)::int as d7_eligible,
        count(distinct a7.id)::int as d7_returned,
        count(*) filter (where p.cohort <= current_date - 30)::int as d30_eligible,
        count(distinct a30.id)::int as d30_returned
      from p
      left join active a1 on a1.id = p.id and a1.day = p.cohort + 1
      left join active a7 on a7.id = p.id and a7.day = p.cohort + 7
      left join active a30 on a30.id = p.id and a30.day = p.cohort + 30
      where p.cohort >= current_date - (v_days - 1)
      group by 1
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalAccounts', (select count(*)::int from p),
      'newSignups', (select count(*)::int from p where cohort >= current_date - (v_days - 1)),
      'dau', (select count(distinct id)::int from active where day = current_date),
      'wau', (select count(distinct id)::int from active where day > current_date - 7),
      'mau', (select count(distinct id)::int from active where day > current_date - 30),
      'retention', (
        select jsonb_object_agg(
          'd' || n,
          jsonb_build_object(
            'eligible', (select count(*)::int from p where cohort <= current_date - n),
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

-- 2. Login: riwayat login terbaru (email disamarkan di SQL) dan grafik login per hari.
create function public.admin_dash_logins(
  p_days integer default 30,
  p_search text default '',
  p_sort text default 'logged_in_at',
  p_dir text default 'desc',
  p_page integer default 1,
  p_page_size integer default 20
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := public._admin_clamp_days(p_days);
  v_page integer := greatest(1, coalesce(p_page, 1));
  v_size integer := least(20, greatest(1, coalesce(p_page_size, 20)));
  v_offset integer := (v_page - 1) * v_size;
  v_search text := lower(trim(coalesce(p_search, '')));
  v_sort text := case
    when p_sort in ('logged_in_at', 'masked_email', 'provider', 'account_state') then p_sort
    else 'logged_in_at'
  end;
  v_dir text := case when lower(coalesce(p_dir, 'desc')) = 'asc' then 'asc' else 'desc' end;
begin
  perform public._admin_assert();

  return (
    with combined as (
      select
        le.user_id,
        le.provider,
        le.logged_in_at
      from public.login_events le
      where le.logged_in_at >= now() - make_interval(days => v_days)
      union all
      -- Cadangan untuk login sebelum trigger aktif: hanya akun yang belum punya catatan pada waktu yang sama.
      select
        u.id as user_id,
        case
          when lower(coalesce(u.raw_app_meta_data ->> 'provider', 'email')) in ('google', 'email')
            then lower(coalesce(u.raw_app_meta_data ->> 'provider', 'email'))
          else 'other'
        end as provider,
        u.last_sign_in_at as logged_in_at
      from auth.users u
      where u.last_sign_in_at is not null
        and u.last_sign_in_at >= now() - make_interval(days => v_days)
        and not exists (
          select 1 from public.login_events le
          where le.user_id = u.id
            and abs(extract(epoch from (le.logged_in_at - u.last_sign_in_at))) < 300
        )
    ),
    enriched as (
      select
        c.user_id,
        c.logged_in_at,
        c.provider,
        public._admin_mask_email(u.email) as masked_email,
        case
          when u.created_at is not null
            and abs(extract(epoch from (c.logged_in_at - u.created_at))) < 300
            then 'baru'
          else 'kembali'
        end as account_state
      from combined c
      left join auth.users u on u.id = c.user_id
    ),
    days as (
      select generate_series(
        (now() at time zone 'Asia/Jakarta')::date - (v_days - 1),
        (now() at time zone 'Asia/Jakarta')::date,
        interval '1 day'
      )::date as day
    ),
    by_day as (
      select (logged_in_at at time zone 'Asia/Jakarta')::date as day, count(*)::int as n
      from enriched
      group by 1
    ),
    filtered as (
      select *
      from enriched
      where v_search = ''
        or strpos(lower(masked_email), v_search) > 0
        or strpos(lower(provider), v_search) > 0
        or strpos(account_state, v_search) > 0
    ),
    ordered as (
      select *
      from filtered
      order by
        case when v_sort = 'logged_in_at' and v_dir = 'asc' then logged_in_at end asc,
        case when v_sort = 'logged_in_at' and v_dir = 'desc' then logged_in_at end desc,
        case when v_sort = 'masked_email' and v_dir = 'asc' then masked_email end asc,
        case when v_sort = 'masked_email' and v_dir = 'desc' then masked_email end desc,
        case when v_sort = 'provider' and v_dir = 'asc' then provider end asc,
        case when v_sort = 'provider' and v_dir = 'desc' then provider end desc,
        case when v_sort = 'account_state' and v_dir = 'asc' then account_state end asc,
        case when v_sort = 'account_state' and v_dir = 'desc' then account_state end desc,
        logged_in_at desc
      limit v_size offset v_offset
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalLogins', (select count(*)::int from enriched),
      'uniqueAccounts', (select count(distinct user_id)::int from enriched),
      'googlePct', (
        select coalesce(round(100.0 * count(*) filter (where provider = 'google') / nullif(count(*), 0), 1), 0)
        from enriched
      ),
      'dailySeries', (
        select coalesce(jsonb_agg(
          jsonb_build_object('day', d.day, 'count', coalesce(b.n, 0))
          order by d.day
        ), '[]'::jsonb)
        from days d
        left join by_day b on b.day = d.day
      ),
      'totalRows', (select count(*)::int from filtered),
      'page', v_page,
      'pageSize', v_size,
      'rows', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'loggedAt', o.logged_in_at,
            'maskedEmail', o.masked_email,
            'provider', o.provider,
            'accountState', o.account_state
          )
        ), '[]'::jsonb)
        from ordered o
      )
    )
  );
end;
$$;

-- 3. Progres: sebaran per level & kota, Paw paling sering ditinggalkan, dan butir dengan tingkat salah tertinggi.
create function public.admin_dash_progress(p_days integer default 30)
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
    with p as (
      select
        pr.id,
        (pr.created_at at time zone 'UTC')::date as cohort,
        pr.history,
        pg.lessons,
        pg.updated_at as progress_updated_at
      from public.profiles pr
      left join public.progress pg on pg.user_id = pr.id
      where pr.updated_at >= now() - make_interval(days => v_days)
         or coalesce(pg.updated_at, pr.created_at) >= now() - make_interval(days => v_days)
    ),
    paw_entries as (
      select
        p.id as user_id,
        substring(l.key from '^(paw-\d{2,3})') as paw_id,
        substring(l.key from '^paw-(\d{2,3})')::int as paw_num,
        (l.value ->> 'completedAt') is not null as completed,
        coalesce((l.value ->> 'completedAt')::numeric, 0) as completed_at
      from p
      cross join lateral jsonb_each(coalesce(p.lessons, '{}'::jsonb)) as l
      where l.key ~ '^paw-\d{2,3}($|:)'
    ),
    user_paws as (
      select
        user_id,
        paw_id,
        paw_num,
        bool_or(completed) as completed,
        max(completed_at) as last_completed_at
      from paw_entries
      group by user_id, paw_id, paw_num
    ),
    user_furthest as (
      select
        p.id as user_id,
        coalesce(max(up.paw_num), 0) as max_paw
      from p
      left join user_paws up on up.user_id = p.id
      group by p.id
    ),
    city_buckets as (
      select
        case
          when max_paw = 0 then 'kana'
          when max_paw <= 18 then 'fukuoka'
          when max_paw <= 36 then 'hiroshima'
          when max_paw <= 60 then 'okayama'
          when max_paw <= 84 then 'kobe'
          when max_paw <= 108 then 'osaka'
          when max_paw <= 132 then 'kyoto'
          else 'nagoya'
        end as city_id,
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
    last_active as (
      select
        pr.id,
        max((h.key)::date) as last_day
      from public.profiles pr
      cross join lateral jsonb_each(pr.history) as h
      where h.key ~ '^\d{4}-\d{2}-\d{2}$'
        and (
          coalesce((h.value ->> 'xp')::int, 0) > 0
          or coalesce((h.value ->> 'lessons')::int, 0) + coalesce((h.value ->> 'reviews')::int, 0) > 0
        )
      group by pr.id
    ),
    stopped as (
      select pr.id
      from public.profiles pr
      left join last_active la on la.id = pr.id
      where coalesce(la.last_day, (pr.created_at at time zone 'UTC')::date) < current_date - 7
    ),
    all_paw_entries as (
      select
        pg.user_id,
        substring(l.key from '^(paw-\d{2,3})') as paw_id,
        substring(l.key from '^paw-(\d{2,3})')::int as paw_num,
        bool_or((l.value ->> 'completedAt') is not null) as completed,
        max(coalesce((l.value ->> 'completedAt')::numeric, 0)) as last_at
      from public.progress pg
      cross join lateral jsonb_each(pg.lessons) as l
      where l.key ~ '^paw-\d{2,3}($|:)'
      group by pg.user_id, 2, 3
    ),
    stopped_paw as (
      select
        s.id as user_id,
        (
          select ape.paw_id
          from all_paw_entries ape
          where ape.user_id = s.id
          order by ape.last_at desc, ape.paw_num desc
          limit 1
        ) as paw_id
      from stopped s
    ),
    paw_completed_counts as (
      select paw_id, paw_num, count(*)::int as completed_users
      from all_paw_entries
      where completed
      group by paw_id, paw_num
    ),
    dropped_paws as (
      select
        sp.paw_id,
        substring(sp.paw_id from '^paw-(\d{2,3})')::int as paw_num,
        count(*)::int as stopped_users,
        coalesce(pcc.completed_users, 0) as completed_users
      from stopped_paw sp
      left join paw_completed_counts pcc on pcc.paw_id = sp.paw_id
      where sp.paw_id is not null
      group by sp.paw_id, 2, pcc.completed_users
      order by stopped_users desc, paw_num asc
      limit 100
    ),
    srs_raw as (
      select 'item' as kind, e.key as item_id,
        coalesce((e.value ->> 'ok')::int, 0) as ok_n,
        coalesce((e.value ->> 'ng')::int, 0) as ng_n
      from public.srs s
      cross join lateral jsonb_each(s.items) as e
      where s.updated_at >= now() - make_interval(days => v_days)
      union all
      select 'kata' as kind, e.key as item_id,
        coalesce((e.value ->> 'ok')::int, 0) as ok_n,
        coalesce((e.value ->> 'ng')::int, 0) as ng_n
      from public.srs s
      cross join lateral jsonb_each(s.words) as e
      where s.updated_at >= now() - make_interval(days => v_days)
      union all
      select 'kanji' as kind, e.key as item_id,
        coalesce((e.value ->> 'ok')::int, 0) as ok_n,
        coalesce((e.value ->> 'ng')::int, 0) as ng_n
      from public.srs s
      cross join lateral jsonb_each(s.kanji) as e
      where s.updated_at >= now() - make_interval(days => v_days)
    ),
    report_counts as (
      select question_id, count(*)::int as reports
      from public.content_reports
      where created_at >= now() - make_interval(days => v_days)
      group by question_id
    ),
    hardest_items as (
      select
        sr.item_id,
        sr.kind,
        sum(sr.ok_n + sr.ng_n)::int as total_answers,
        sum(sr.ng_n)::int as wrong_answers,
        round(100.0 * sum(sr.ng_n) / nullif(sum(sr.ok_n + sr.ng_n), 0), 1) as wrong_pct,
        coalesce(rc.reports, 0) as reports
      from srs_raw sr
      left join report_counts rc on rc.question_id = sr.item_id
      group by sr.item_id, sr.kind, rc.reports
      having sum(sr.ok_n + sr.ng_n) >= 5 and sum(sr.ng_n) > 0
      order by wrong_pct desc, wrong_answers desc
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
            'cityName', case
              when dp.paw_num <= 18 then 'Fukuoka'
              when dp.paw_num <= 36 then 'Hiroshima'
              when dp.paw_num <= 60 then 'Okayama'
              when dp.paw_num <= 84 then 'Kobe'
              when dp.paw_num <= 108 then 'Osaka'
              when dp.paw_num <= 132 then 'Kyoto'
              else 'Nagoya'
            end,
            'level', case
              when dp.paw_num <= 36 then 'N5'
              when dp.paw_num <= 84 then 'N4'
              else 'N3'
            end,
            'stoppedUsers', dp.stopped_users,
            'completedUsers', dp.completed_users,
            'dropPct', coalesce(
              round(100.0 * dp.stopped_users / nullif(dp.stopped_users + dp.completed_users, 0), 1),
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

-- 4. Latsol: jumlah percobaan dan rata-rata skor per level (N5, N4, N3) dan jenis.
create function public.admin_dash_latsol(p_days integer default 30)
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
      cross join lateral jsonb_each(pg.units) as u
      cross join lateral jsonb_array_elements(coalesce(u.value -> 'attempts', '[]'::jsonb)) as att
      where u.key ~ '^latsol-n[345]-(kosakata|tatabahasa|membaca|mendengar)$'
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

-- 5. Saweria: total dukungan, daftar dukungan terbaru, dan grafik per bulan (12 bulan terakhir).
create function public.admin_dash_saweria(
  p_days integer default 30,
  p_search text default '',
  p_sort text default 'donated_at',
  p_dir text default 'desc',
  p_page integer default 1,
  p_page_size integer default 20
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := public._admin_clamp_days(p_days);
  v_page integer := greatest(1, coalesce(p_page, 1));
  v_size integer := least(20, greatest(1, coalesce(p_page_size, 20)));
  v_offset integer := (v_page - 1) * v_size;
  v_search text := lower(trim(coalesce(p_search, '')));
  v_sort text := case
    when p_sort in ('donated_at', 'supporter_label', 'amount_raw', 'amount_net') then p_sort
    else 'donated_at'
  end;
  v_dir text := case when lower(coalesce(p_dir, 'desc')) = 'asc' then 'asc' else 'desc' end;
begin
  perform public._admin_assert();

  return (
    with in_range as (
      select *
      from public.saweria_donations
      where donated_at >= now() - make_interval(days => v_days)
    ),
    months as (
      select date_trunc('month', (now() at time zone 'Asia/Jakarta') - make_interval(months => n))::date as month_start
      from generate_series(0, 11) as n
    ),
    monthly as (
      select
        date_trunc('month', donated_at at time zone 'Asia/Jakarta')::date as month_start,
        coalesce(sum(amount_raw), 0)::bigint as total_gross,
        coalesce(sum(amount_net), 0)::bigint as total_net,
        count(*)::int as tx_count
      from public.saweria_donations
      where donated_at >= now() - interval '370 days'
      group by 1
    ),
    filtered as (
      select *
      from in_range
      where v_search = ''
        or strpos(lower(supporter_label), v_search) > 0
        or strpos(lower(message), v_search) > 0
    ),
    ordered as (
      select *
      from filtered
      order by
        case when v_sort = 'donated_at' and v_dir = 'asc' then donated_at end asc,
        case when v_sort = 'donated_at' and v_dir = 'desc' then donated_at end desc,
        case when v_sort = 'supporter_label' and v_dir = 'asc' then supporter_label end asc,
        case when v_sort = 'supporter_label' and v_dir = 'desc' then supporter_label end desc,
        case when v_sort = 'amount_raw' and v_dir = 'asc' then amount_raw end asc,
        case when v_sort = 'amount_raw' and v_dir = 'desc' then amount_raw end desc,
        case when v_sort = 'amount_net' and v_dir = 'asc' then amount_net end asc,
        case when v_sort = 'amount_net' and v_dir = 'desc' then amount_net end desc,
        donated_at desc
      limit v_size offset v_offset
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'totalGross', (select coalesce(sum(amount_raw), 0)::bigint from in_range),
      'totalNet', (select coalesce(sum(amount_net), 0)::bigint from in_range),
      'txCount', (select count(*)::int from in_range),
      'avgAmount', (select coalesce(round(avg(amount_raw)), 0)::bigint from in_range),
      'monthlySeries', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'month', to_char(m.month_start, 'YYYY-MM'),
            'totalGross', coalesce(mo.total_gross, 0),
            'totalNet', coalesce(mo.total_net, 0),
            'txCount', coalesce(mo.tx_count, 0)
          )
          order by m.month_start
        ), '[]'::jsonb)
        from months m
        left join monthly mo on mo.month_start = m.month_start
      ),
      'totalRows', (select count(*)::int from filtered),
      'page', v_page,
      'pageSize', v_size,
      'rows', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'donatedAt', o.donated_at,
            'supporterLabel', o.supporter_label,
            'amountRaw', o.amount_raw,
            'amountNet', o.amount_net,
            'currency', o.currency,
            'message', o.message,
            'source', o.source
          )
        ), '[]'::jsonb)
        from ordered o
      )
    )
  );
end;
$$;

-- 6. Buku Paw: jumlah unduhan per Paw.
create function public.admin_dash_buku_paw(p_days integer default 30)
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
        paw_id,
        substring(paw_id from '^paw-(\d{2,3})')::int as paw_num,
        user_id,
        created_at
      from public.buku_paw_downloads
      where created_at >= now() - make_interval(days => v_days)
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
            'cityName', case
              when g.paw_num <= 18 then 'Fukuoka'
              when g.paw_num <= 36 then 'Hiroshima'
              when g.paw_num <= 60 then 'Okayama'
              when g.paw_num <= 84 then 'Kobe'
              when g.paw_num <= 108 then 'Osaka'
              when g.paw_num <= 132 then 'Kyoto'
              else 'Nagoya'
            end,
            'level', case
              when g.paw_num <= 36 then 'N5'
              when g.paw_num <= 84 then 'N4'
              else 'N3'
            end,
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

-- 7. Kesehatan: status koneksi database, jumlah error klien, laporan soal, dan error terbaru.
create function public.admin_dash_health(
  p_days integer default 30,
  p_search text default '',
  p_sort text default 'created_at',
  p_dir text default 'desc',
  p_page integer default 1,
  p_page_size integer default 20
)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_days integer := public._admin_clamp_days(p_days);
  v_page integer := greatest(1, coalesce(p_page, 1));
  v_size integer := least(20, greatest(1, coalesce(p_page_size, 20)));
  v_offset integer := (v_page - 1) * v_size;
  v_search text := lower(trim(coalesce(p_search, '')));
  v_sort text := case
    when p_sort in ('created_at', 'kind', 'route', 'app_version') then p_sort
    else 'created_at'
  end;
  v_dir text := case when lower(coalesce(p_dir, 'desc')) = 'asc' then 'asc' else 'desc' end;
begin
  perform public._admin_assert();

  return (
    with in_range as (
      select *
      from public.client_errors
      where created_at >= now() - make_interval(days => v_days)
    ),
    days as (
      select generate_series(
        (now() at time zone 'Asia/Jakarta')::date - (v_days - 1),
        (now() at time zone 'Asia/Jakarta')::date,
        interval '1 day'
      )::date as day
    ),
    by_day as (
      select (created_at at time zone 'Asia/Jakarta')::date as day, count(*)::int as n
      from in_range
      group by 1
    ),
    filtered as (
      select *
      from in_range
      where v_search = ''
        or strpos(lower(message), v_search) > 0
        or strpos(lower(route), v_search) > 0
        or strpos(lower(kind), v_search) > 0
        or strpos(lower(app_version), v_search) > 0
    ),
    ordered as (
      select *
      from filtered
      order by
        case when v_sort = 'created_at' and v_dir = 'asc' then created_at end asc,
        case when v_sort = 'created_at' and v_dir = 'desc' then created_at end desc,
        case when v_sort = 'kind' and v_dir = 'asc' then kind end asc,
        case when v_sort = 'kind' and v_dir = 'desc' then kind end desc,
        case when v_sort = 'route' and v_dir = 'asc' then route end asc,
        case when v_sort = 'route' and v_dir = 'desc' then route end desc,
        case when v_sort = 'app_version' and v_dir = 'asc' then app_version end asc,
        case when v_sort = 'app_version' and v_dir = 'desc' then app_version end desc,
        created_at desc
      limit v_size offset v_offset
    )
    select jsonb_build_object(
      'generated', now(),
      'days', v_days,
      'dbTime', now(),
      'errorCount', (select count(*)::int from in_range),
      'reportCount', (
        select count(*)::int from public.content_reports
        where created_at >= now() - make_interval(days => v_days)
      ),
      'dailySeries', (
        select coalesce(jsonb_agg(
          jsonb_build_object('day', d.day, 'count', coalesce(b.n, 0))
          order by d.day
        ), '[]'::jsonb)
        from days d
        left join by_day b on b.day = d.day
      ),
      'totalRows', (select count(*)::int from filtered),
      'page', v_page,
      'pageSize', v_size,
      'rows', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'createdAt', o.created_at,
            'kind', o.kind,
            'message', o.message,
            'route', o.route,
            'appVersion', o.app_version
          )
        ), '[]'::jsonb)
        from ordered o
      )
    )
  );
end;
$$;

revoke all on function public.admin_dash_overview(integer) from public, anon;
revoke all on function public.admin_dash_logins(integer, text, text, text, integer, integer) from public, anon;
revoke all on function public.admin_dash_progress(integer) from public, anon;
revoke all on function public.admin_dash_latsol(integer) from public, anon;
revoke all on function public.admin_dash_saweria(integer, text, text, text, integer, integer) from public, anon;
revoke all on function public.admin_dash_buku_paw(integer) from public, anon;
revoke all on function public.admin_dash_health(integer, text, text, text, integer, integer) from public, anon;

grant execute on function public.admin_dash_overview(integer) to authenticated;
grant execute on function public.admin_dash_logins(integer, text, text, text, integer, integer) to authenticated;
grant execute on function public.admin_dash_progress(integer) to authenticated;
grant execute on function public.admin_dash_latsol(integer) to authenticated;
grant execute on function public.admin_dash_saweria(integer, text, text, text, integer, integer) to authenticated;
grant execute on function public.admin_dash_buku_paw(integer) to authenticated;
grant execute on function public.admin_dash_health(integer, text, text, text, integer, integer) to authenticated;
