-- Penguatan keamanan SQL (H-1, H-2, M-1, M-4):
-- 1. Helper privat IMMUTABLE untuk escape HTML dan konversi nilai JSONB secara aman (menolak NaN/Infinity/overflow).
-- 2. H-1: kunci new.created_at := now() + pg_advisory_xact_lock pada 4 trigger rate-limit, tambah bucket internal
--    per akun (20/10 menit) untuk client_errors, dan perketat policy INSERT authenticated di feedback.
-- 3. H-1 + M-1: batasi kirim_ringkasan_saran() dengan created_at <= now() & LIMIT 200, escape HTML pada app_version
--    dan note, serta tambah CHECK format app_version (NOT VALID).
-- 4. M-4: kunci profiles.created_at lewat profiles_touch_timestamps() dan tambah CHECK tipe objek + batas ukuran
--    JSONB (NOT VALID) pada profiles, progress, dan srs tanpa mengubah trigger touch_updated_at().
-- 5. H-2: lindungi seluruh cast JSONB di 4 RPC analitik admin (admin_retention, admin_dash_overview,
--    admin_dash_progress, admin_dash_latsol).

-- ============================================================================
-- 1. Helper privat IMMUTABLE
-- ============================================================================

create or replace function public._escape_html(p text)
returns text
language sql
immutable
set search_path = ''
as $$
  select replace(
    replace(
      replace(
        replace(
          replace(coalesce(p, ''), '&', '&amp;'),
          '<', '&lt;'
        ),
        '>', '&gt;'
      ),
      '"', '&quot;'
    ),
    '''', '&#39;'
  );
$$;

create or replace function public._safe_date(p text)
returns date
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p is null or p !~ '^\d{4}-\d{2}-\d{2}$' then
    return null;
  end if;
  return p::date;
exception
  when datetime_field_overflow or invalid_datetime_format or invalid_text_representation then
    return null;
end;
$$;

create or replace function public._safe_bigint(p text)
returns bigint
language plpgsql
immutable
set search_path = ''
as $$
begin
  if p is null then
    return null;
  end if;
  return p::bigint;
exception
  when invalid_text_representation or numeric_value_out_of_range then
    return null;
end;
$$;

create or replace function public._safe_numeric(p text)
returns numeric
language plpgsql
immutable
set search_path = ''
as $$
declare
  v numeric;
begin
  if p is null then
    return null;
  end if;
  v := p::numeric;
  if v = 'NaN'::numeric or v = 'Infinity'::numeric or v = '-Infinity'::numeric then
    return null;
  end if;
  return v;
exception
  when invalid_text_representation or numeric_value_out_of_range then
    return null;
end;
$$;

create or replace function public._safe_ms_timestamp(p text)
returns timestamptz
language plpgsql
immutable
set search_path = ''
as $$
declare
  v numeric := public._safe_numeric(p);
begin
  if v is null or v < 946684800000 or v > 4102444800000 then
    return null;
  end if;
  return to_timestamp((v / 1000.0)::double precision);
exception
  when datetime_field_overflow or numeric_value_out_of_range then
    return null;
end;
$$;

revoke all on function public._escape_html(text) from public, anon, authenticated;
revoke all on function public._safe_date(text) from public, anon, authenticated;
revoke all on function public._safe_bigint(text) from public, anon, authenticated;
revoke all on function public._safe_numeric(text) from public, anon, authenticated;
revoke all on function public._safe_ms_timestamp(text) from public, anon, authenticated;

-- ============================================================================
-- 2. H-1: Trigger rate-limit & policy INSERT feedback
-- ============================================================================

create or replace function public.limit_content_reports()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.created_at := now();
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext('limit_content_reports:' || coalesce(new.user_id::text, ''))
  );
  if (
    select count(*) from public.content_reports
    where user_id = new.user_id and created_at > now() - interval '1 hour'
  ) >= 30 then
    raise exception 'too many reports' using errcode = '54000';
  end if;
  return new;
end;
$$;

revoke all on function public.limit_content_reports() from public, anon, authenticated;

create or replace function public.limit_feedback()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.created_at := now();
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext('limit_feedback:' || coalesce(new.user_id::text, 'anon'))
  );
  if new.user_id is not null and (
    select count(*) from public.feedback
    where user_id = new.user_id and created_at > now() - interval '1 hour'
  ) >= 10 then
    raise exception 'too many feedback' using errcode = '54000';
  end if;
  if new.user_id is null and (
    select count(*) from public.feedback
    where user_id is null and created_at > now() - interval '1 hour'
  ) >= 100 then
    raise exception 'too many feedback' using errcode = '54000';
  end if;
  return new;
end;
$$;

revoke all on function public.limit_feedback() from public, anon, authenticated;

create or replace function public.limit_buku_paw_downloads()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.created_at := now();
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext('limit_buku_paw_downloads:' || coalesce(new.user_id::text, ''))
  );
  if (
    select count(*) from public.buku_paw_downloads
    where user_id = new.user_id and created_at > now() - interval '1 hour'
  ) >= 60 then
    raise exception 'too many downloads logged' using errcode = '54000';
  end if;
  return new;
end;
$$;

revoke all on function public.limit_buku_paw_downloads() from public, anon, authenticated;

create table if not exists public._client_error_rate (
  bucket text primary key,
  window_start timestamptz not null,
  hits integer not null
);

alter table public._client_error_rate enable row level security;
revoke all on table public._client_error_rate from public, anon, authenticated;

comment on table public._client_error_rate is 'Penghitung internal rate-limit error klien per akun per 10 menit (tanpa user_id mentah).';

create or replace function public.limit_client_errors()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_uid uuid := (select auth.uid());
  v_slot bigint;
  v_bucket text;
  v_hits integer;
begin
  new.created_at := v_now;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('limit_client_errors'));

  if v_uid is not null then
    v_slot := floor(extract(epoch from v_now) / 600)::bigint;
    v_bucket := pg_catalog.md5(coalesce(v_uid::text, '') || ':' || v_slot::text);

    delete from public._client_error_rate
    where window_start < v_now - interval '1 hour';

    insert into public._client_error_rate (bucket, window_start, hits)
    values (v_bucket, to_timestamp((v_slot * 600)::double precision), 1)
    on conflict (bucket) do update
      set hits = public._client_error_rate.hits + 1
    returning hits into v_hits;

    if v_hits > 20 then
      raise exception 'error log rate limited' using errcode = '54000';
    end if;
  end if;

  if (
    select count(*) from public.client_errors
    where created_at > v_now - interval '10 minutes'
  ) >= 120 then
    raise exception 'error log rate limited' using errcode = '54000';
  end if;
  return new;
end;
$$;

revoke all on function public.limit_client_errors() from public, anon, authenticated;

drop policy if exists "Pengguna menambah saran miliknya sendiri" on public.feedback;
create policy "Pengguna menambah saran miliknya sendiri" on public.feedback
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- ============================================================================
-- 3. H-1 + M-1: Ringkasan saran & validasi app_version
-- ============================================================================

create or replace function public.kirim_ringkasan_saran()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  api_key text;
  jumlah int;
  isi text;
  catatan_sisa text := '';
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if api_key is null then
    return;
  end if;

  select count(*) into jumlah
  from public.feedback
  where created_at > now() - interval '24 hours'
    and created_at <= now();
  if jumlah = 0 then
    return;
  end if;

  select string_agg(
    format(
      '<li style="margin:0 0 12px"><div style="color:#6b7280;font-size:12px">%s WIB · %s · %s · versi %s</div><div style="white-space:pre-wrap">%s</div></li>',
      to_char(f.created_at at time zone 'Asia/Jakarta', 'DD Mon HH24:MI'),
      public._escape_html(upper(f.locale)),
      case when f.user_id is null then 'tamu' else 'akun' end,
      public._escape_html(f.app_version),
      public._escape_html(f.note)
    ),
    '' order by f.created_at asc
  ) into isi
  from (
    select created_at, locale, user_id, app_version, note
    from public.feedback
    where created_at > now() - interval '24 hours'
      and created_at <= now()
    order by created_at asc
    limit 200
  ) f;

  if jumlah > 200 then
    catatan_sisa := format(
      '<p style="font-size:12px;color:#6b7280">Menampilkan 200 dari %s saran terlama dalam 24 jam terakhir.</p>',
      jumlah
    );
  end if;

  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || api_key, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'atum <noreply@atum.pet>',
      'to', jsonb_build_array('halo@atum.pet'),
      'subject', format('Ringkasan saran atum: %s saran baru', jumlah),
      'html', format(
        '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;color:#1f2430"><p style="font-size:16px">%s saran baru dalam 24 jam terakhir.</p><ul style="padding-left:18px">%s</ul>%s<p style="font-size:12px;color:#6b7280">Semua saran ada di Supabase, tabel feedback.</p></div>',
        jumlah,
        coalesce(isi, ''),
        catatan_sisa
      )
    )
  );
end;
$$;

revoke all on function public.kirim_ringkasan_saran() from public, anon, authenticated;

do $$
begin
  alter table public.feedback
    add constraint feedback_app_version_format_check
    check (app_version ~ '^[0-9A-Za-z._-]{0,20}$') not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.content_reports
    add constraint content_reports_app_version_format_check
    check (app_version ~ '^[0-9A-Za-z._-]{0,20}$') not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.client_errors
    add constraint client_errors_app_version_format_check
    check (app_version ~ '^[0-9A-Za-z._-]{0,20}$') not valid;
exception when duplicate_object then null;
end $$;

-- ============================================================================
-- 4. M-4: Kunci profiles.created_at & CHECK ukuran/bentuk JSONB (NOT VALID)
-- ============================================================================

create or replace function public.profiles_touch_timestamps()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  is_client boolean :=
    current_user in ('anon', 'authenticated')
    or coalesce(pg_catalog.current_setting('request.jwt.claim.role', true), '') in ('anon', 'authenticated');
begin
  -- Klien PostgREST (anon/authenticated) tidak boleh memalsukan created_at; peran pemeliharaan (mis. restore pg_dump)
  -- tetap mempertahankan timestamp historis bila disertakan.
  if tg_op = 'INSERT' then
    new.created_at := case when is_client then now() else coalesce(new.created_at, now()) end;
    new.updated_at := case when is_client then now() else coalesce(new.updated_at, now()) end;
  else
    new.created_at := case when is_client then old.created_at else coalesce(new.created_at, old.created_at) end;
    new.updated_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before insert or update on public.profiles
  for each row execute function public.profiles_touch_timestamps();

do $$
begin
  alter table public.profiles
    add constraint profiles_display_name_len_check
    check (char_length(coalesce(display_name, '')) <= 120) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_onboarding_json_check
    check (
      onboarding is null
      or (jsonb_typeof(onboarding) = 'object' and octet_length(onboarding::text) <= 16384)
    ) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_settings_json_check
    check (jsonb_typeof(settings) = 'object' and octet_length(settings::text) <= 65536) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_stats_json_check
    check (jsonb_typeof(stats) = 'object' and octet_length(stats::text) <= 32768) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_history_json_check
    check (jsonb_typeof(history) = 'object' and octet_length(history::text) <= 131072) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_badges_json_check
    check (jsonb_typeof(badges) = 'object' and octet_length(badges::text) <= 65536) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.profiles
    add constraint profiles_closet_json_check
    check (jsonb_typeof(closet) = 'object' and octet_length(closet::text) <= 262144) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.progress
    add constraint progress_lessons_json_check
    check (jsonb_typeof(lessons) = 'object' and octet_length(lessons::text) <= 524288) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.progress
    add constraint progress_units_json_check
    check (jsonb_typeof(units) = 'object' and octet_length(units::text) <= 262144) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.progress
    add constraint progress_placement_json_check
    check (
      placement is null
      or (jsonb_typeof(placement) = 'object' and octet_length(placement::text) <= 65536)
    ) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.srs
    add constraint srs_items_json_check
    check (jsonb_typeof(items) = 'object' and octet_length(items::text) <= 1048576) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.srs
    add constraint srs_words_json_check
    check (jsonb_typeof(words) = 'object' and octet_length(words::text) <= 1048576) not valid;
exception when duplicate_object then null;
end $$;

do $$
begin
  alter table public.srs
    add constraint srs_kanji_json_check
    check (jsonb_typeof(kanji) = 'object' and octet_length(kanji::text) <= 1048576) not valid;
exception when duplicate_object then null;
end $$;

-- ============================================================================
-- 5. H-2: Safe-cast 4 RPC analitik admin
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
      select id, (created_at at time zone 'UTC')::date as cohort, history
      from public.profiles
    ),
    active as (
      select p.id, p.cohort, d.day
      from p
      cross join lateral jsonb_each(
        case when jsonb_typeof(p.history) = 'object' then p.history else '{}'::jsonb end
      ) as h
      cross join lateral (select public._safe_date(h.key) as day) as d
      where d.day is not null
        and (
          coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0
          or coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0
          or coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0
        )
    ),
    last_seen as (
      select id, max(day) as day from active group by id
    ),
    stopped as (
      select p.id
      from p
      left join last_seen l on l.id = p.id
      where coalesce(l.day, p.cohort) < current_date - 7
    ),
    last_lesson as (
      select s.id, (
        select l.key
        from public.progress g
        cross join lateral jsonb_each(
          case when jsonb_typeof(g.lessons) = 'object' then g.lessons else '{}'::jsonb end
        ) as l
        cross join lateral (select public._safe_numeric(l.value ->> 'completedAt') as completed_at) as c
        where g.user_id = s.id
          and c.completed_at is not null
          and c.completed_at between 0 and 4102444800000
        order by c.completed_at desc
        limit 1
      ) as lesson
      from stopped s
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
      'retention', (
        select jsonb_object_agg(
          'd' || n,
          jsonb_build_object(
            'eligible', (select count(*) from p where cohort <= current_date - n),
            'returned', (select count(distinct id) from active where day = cohort + n)
          )
        )
        from unnest(array[1, 7, 30]) as n
      ),
      'dau', (select count(distinct id) from active where day = current_date),
      'wau', (select count(distinct id) from active where day > current_date - 7),
      'mau', (select count(distinct id) from active where day > current_date - 30),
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
      select p.id, p.cohort, d.day
      from p
      cross join lateral jsonb_each(
        case when jsonb_typeof(p.history) = 'object' then p.history else '{}'::jsonb end
      ) as h
      cross join lateral (select public._safe_date(h.key) as day) as d
      where d.day is not null
        and (
          coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0
          or coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0
          or coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0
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

revoke all on function public.admin_dash_overview(integer) from public, anon;
grant execute on function public.admin_dash_overview(integer) to authenticated;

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
        case when jsonb_typeof(pr.history) = 'object' then pr.history else '{}'::jsonb end as history,
        case when jsonb_typeof(pg.lessons) = 'object' then pg.lessons else '{}'::jsonb end as lessons
      from public.profiles pr
      left join public.progress pg on pg.user_id = pr.id
      where not exists (select 1 from public.admins a where a.user_id = pr.id)
    ),
    active_history as (
      select
        na.id as user_id,
        d.day
      from non_admin na
      cross join lateral jsonb_each(na.history) as h
      cross join lateral (select public._safe_date(h.key) as day) as d
      where d.day is not null
        and (
          coalesce(public._safe_bigint(h.value ->> 'xp'), 0) > 0
          or coalesce(public._safe_bigint(h.value ->> 'lessons'), 0) > 0
          or coalesce(public._safe_bigint(h.value ->> 'reviews'), 0) > 0
        )
    ),
    all_paw_steps as (
      select
        na.id as user_id,
        na.content_version,
        substring(l.key from '^(paw-\d{2,3})') as paw_id,
        substring(l.key from '^paw-(\d{2,3})')::int as paw_num,
        (l.key ~ '^paw-\d{2,3}:palm$' and c.completed_at is not null) as palm_completed,
        coalesce(c.completed_at, 0) as completed_at
      from non_admin na
      cross join lateral jsonb_each(na.lessons) as l
      cross join lateral (
        select case
          when r.raw_c between 0 and 4102444800000 then r.raw_c
          else null
        end as completed_at
        from (select public._safe_numeric(l.value ->> 'completedAt') as raw_c) r
      ) as c
      where l.key ~ '^paw-\d{2,3}($|:)'
        and (
          c.completed_at is not null
          or coalesce(public._safe_bigint(l.value ->> 'sessionsDone'), 0) > 0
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
        (public._safe_ms_timestamp(max(completed_at)::text) at time zone 'Asia/Jakarta')::date as last_day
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
        least(greatest(coalesce(public._safe_bigint(e.value ->> 'ok'), 0), 0), 1000000)::bigint as ok_n,
        least(greatest(coalesce(public._safe_bigint(e.value ->> 'ng'), 0), 0), 1000000)::bigint as ng_n
      from public.srs s
      cross join lateral jsonb_each(
        case when jsonb_typeof(s.items) = 'object' then s.items else '{}'::jsonb end
      ) as e
      where s.updated_at >= now() - make_interval(days => v_days)
        and not exists (select 1 from public.admins a where a.user_id = s.user_id)
        and (
          coalesce(public._safe_bigint(e.value ->> 'last'), 0) = 0
          or coalesce(public._safe_bigint(e.value ->> 'last'), 0) >= v_cutoff_ms
        )
      union all
      select 'kata' as kind, e.key as item_id,
        least(greatest(coalesce(public._safe_bigint(e.value ->> 'ok'), 0), 0), 1000000)::bigint as ok_n,
        least(greatest(coalesce(public._safe_bigint(e.value ->> 'ng'), 0), 0), 1000000)::bigint as ng_n
      from public.srs s
      cross join lateral jsonb_each(
        case when jsonb_typeof(s.words) = 'object' then s.words else '{}'::jsonb end
      ) as e
      where s.updated_at >= now() - make_interval(days => v_days)
        and not exists (select 1 from public.admins a where a.user_id = s.user_id)
        and (
          coalesce(public._safe_bigint(e.value ->> 'last'), 0) = 0
          or coalesce(public._safe_bigint(e.value ->> 'last'), 0) >= v_cutoff_ms
        )
      union all
      select 'kanji' as kind, e.key as item_id,
        least(greatest(coalesce(public._safe_bigint(e.value ->> 'ok'), 0), 0), 1000000)::bigint as ok_n,
        least(greatest(coalesce(public._safe_bigint(e.value ->> 'ng'), 0), 0), 1000000)::bigint as ng_n
      from public.srs s
      cross join lateral jsonb_each(
        case when jsonb_typeof(s.kanji) = 'object' then s.kanji else '{}'::jsonb end
      ) as e
      where s.updated_at >= now() - make_interval(days => v_days)
        and not exists (select 1 from public.admins a where a.user_id = s.user_id)
        and (
          coalesce(public._safe_bigint(e.value ->> 'last'), 0) = 0
          or coalesce(public._safe_bigint(e.value ->> 'last'), 0) >= v_cutoff_ms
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
        sum(sr.ok_n + sr.ng_n)::bigint as total_answers,
        sum(sr.ng_n)::bigint as wrong_answers,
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

revoke all on function public.admin_dash_progress(integer) from public, anon;
grant execute on function public.admin_dash_progress(integer) to authenticated;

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
        and u.key ~ '^latsol-n[345]-(kosakata|tatabahasa|membaca|mendengar)$'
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

revoke all on function public.admin_dash_latsol(integer) from public, anon;
grant execute on function public.admin_dash_latsol(integer) to authenticated;
