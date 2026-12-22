-- Peringkat mingguan (keputusan pemilik, 22 Desember 2026): XP Senin sampai Minggu (WIB), grup acak paling banyak 30
-- akun, tanpa liga. Hanya akun yang memilih nama tampilan yang ikut dan terlihat; nama Google, email, dan ID akun tidak
-- pernah dikembalikan. XP dibaca dari `profiles.history` yang dikirim aplikasi, jadi dibatasi per hari dan bisa
-- disembunyikan admin. Tag paket baru terisi kalau 20261222140000_paket_berbayar.sql sudah dijalankan.

create table public.rank_players (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Pegangan admin, supaya ID akun tidak keluar dari server.
  ref uuid not null unique default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 10),
  level text not null default 'Kana' check (level in ('Kana', 'N5', 'N4', 'N3', 'N2')),
  active boolean not null default true,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.rank_weeks (
  week date primary key check (extract(isodow from week) = 1),
  closed_at timestamptz
);

-- `place`, `xp`, dan `koban` terisi saat minggunya ditutup.
create table public.rank_members (
  week date not null references public.rank_weeks (week) on delete cascade,
  user_id uuid not null references public.rank_players (user_id) on delete cascade,
  group_no integer not null,
  place integer,
  xp integer,
  koban integer,
  primary key (week, user_id)
);
create index rank_members_group_idx on public.rank_members (week, group_no);
create index rank_members_user_idx on public.rank_members (user_id);

alter table public.rank_players enable row level security;
alter table public.rank_weeks enable row level security;
alter table public.rank_members enable row level security;
revoke all on table public.rank_players, public.rank_weeks, public.rank_members from public, anon, authenticated;

create function public._rank_week()
returns date
language sql
stable
set search_path = ''
as $$ select pg_catalog.date_trunc('week', pg_catalog.timezone('Asia/Jakarta', pg_catalog.now()))::date; $$;

-- XP satu minggu dari riwayat harian. Satu hari dihitung paling banyak 400 XP (sekitar 30 sesi).
create function public._rank_xp(p_history jsonb, p_week date)
returns integer
language sql
immutable
set search_path = ''
as $$
  select coalesce(sum(
    case when pg_catalog.jsonb_typeof(p_history -> (p_week + d)::text -> 'xp') = 'number'
      then least(400, greatest(0, pg_catalog.floor((p_history -> (p_week + d)::text ->> 'xp')::numeric))) else 0 end
  ), 0)::integer
  from pg_catalog.generate_series(0, 6) d;
$$;

-- Nama yang boleh tampil: huruf Latin, kana, kanji, angka, spasi, dan tanda hubung; tanpa nomor telepon, kata kasar,
-- atau mengaku admin. Angka pengganti huruf (k0nt0l) dan huruf berulang ikut terbaca.
create function public._rank_text_ok(p_name text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_words text;
  v_flat text;
begin
  if p_name is null or p_name !~ '^[A-Za-z0-9À-ÖØ-öø-ÿぁ-ゖァ-ヺー々一-鿿 _-]+$'
    or p_name !~ '[A-Za-zÀ-ÖØ-öø-ÿぁ-ゖァ-ヺ一-鿿]'
    or pg_catalog.char_length(pg_catalog.regexp_replace(p_name, '[^0-9]', '', 'g')) > 5 then
    return false;
  end if;
  v_words := pg_catalog.regexp_replace(
    pg_catalog.translate(pg_catalog.lower(p_name), '0134578_-', 'oieastb  '), '[^a-z ]', '', 'g');
  if pg_catalog.replace(v_words, ' ', '') ~ 'nigg(a|er)' then return false; end if;
  v_words := pg_catalog.regexp_replace(v_words, '(.)\1+', '\1', 'g');
  v_flat := pg_catalog.replace(v_words, ' ', '');
  return v_flat !~ '(kontol|kntl|memek|ngentot|ngentod|jembut|bangsat|bajingan|jancok|jancuk|kimak|pantek|lonte|pelacur|ngewe|colmek|bokep|goblok|tolol|anjing|fuck|bitch|cunt|pusy|porn|hitler)'
    and v_words !~ '(^| )(asu|babi|tai|taik|coli|itil|puki|titit|peler|pepek|anal|sex|seks|shit|rape|nazi|dick|cock|penis|vagina|admin|moderator|oficial|resmi)( |$)'
    and p_name !~ '(まんこ|マンコ|ちんこ|チンコ|ちんぽ|チンポ|死ね|しね$)';
end;
$$;

-- Paket yang masih berlaku untuk tag di papan. Tabel paketnya boleh belum ada.
create function public._rank_plan(p_user uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_plan text;
begin
  if pg_catalog.to_regclass('public.entitlements') is null then return null; end if;
  execute $q$
    select case when pg_catalog.bool_or(e.kind <> 'pass') then 'maneki' when count(*) > 0 then 'pass' end
    from public.entitlements e
    where e.user_id = $1 and e.revoked_at is null and e.starts_at <= pg_catalog.now()
      and (e.ends_at is null or e.ends_at > pg_catalog.now())
  $q$ into v_plan using p_user;
  return v_plan;
end;
$$;

-- Pergantian minggu, dikerjakan panggilan pertama sesudah waktunya. Minggu lama ditutup Senin pukul 06.00 WIB supaya
-- belajar Minggu malam sempat terkirim. Grup baru diacak dari akun yang belajar minggu lalu, dibagi rata.
create function public._rank_roll()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_week date := public._rank_week();
  v_old date;
begin
  if exists (select 1 from public.rank_weeks w where w.week = v_week) and not exists (
    select 1 from public.rank_weeks w
    where w.week < v_week and w.closed_at is null
      and pg_catalog.now() >= pg_catalog.timezone('Asia/Jakarta', w.week + interval '7 days 6 hours')
  ) then
    return;
  end if;
  perform pg_catalog.pg_advisory_xact_lock(7220150000);

  for v_old in
    select w.week from public.rank_weeks w
    where w.week < v_week and w.closed_at is null
      and pg_catalog.now() >= pg_catalog.timezone('Asia/Jakarta', w.week + interval '7 days 6 hours')
    order by w.week
  loop
    with score as (
      select m.user_id, m.group_no, public._rank_xp(p.history, v_old) as xp
      from public.rank_members m
      join public.rank_players r on r.user_id = m.user_id and r.active and not r.hidden
      join public.profiles p on p.id = m.user_id
      where m.week = v_old
    ), placed as (
      select s.*, rank() over (partition by s.group_no order by s.xp desc) as place,
        -- Hadiah peringkat butuh paling sedikit 5 akun yang belajar di grup itu.
        count(*) filter (where s.xp > 0) over (partition by s.group_no) as busy
      from score s
    )
    update public.rank_members m
    set xp = d.xp, place = d.place,
      koban = case when d.xp = 0 or d.busy < 5 or d.place > 10 then 0
        when d.place = 1 then 40 when d.place <= 3 then 25 else 10 end
    from placed d
    where m.week = v_old and m.user_id = d.user_id;
    update public.rank_weeks w set closed_at = pg_catalog.now() where w.week = v_old;
  end loop;

  insert into public.rank_weeks (week) values (v_week) on conflict do nothing;
  if found then
    insert into public.rank_members (week, user_id, group_no)
    select v_week, q.user_id, 1 + (q.n - 1) % greatest(1, pg_catalog.ceil(q.total / 30.0)::integer)
    from (
      select r.user_id, row_number() over (order by pg_catalog.random())::integer as n, count(*) over () as total
      from public.rank_players r
      join public.profiles p on p.id = r.user_id
      where r.active and not r.hidden and public._rank_xp(p.history, v_week - 7) > 0
    ) q;
  end if;
end;
$$;

-- Papan akun yang memanggil. Akun yang ikut tapi belum punya grup minggu ini masuk ke grup yang paling sepi.
create function public.rank_state(p_level text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_week date := public._rank_week();
  v_player public.rank_players;
  v_group integer;
  v_rows jsonb := '[]'::jsonb;
begin
  if v_uid is null then raise exception 'not signed in' using errcode = '42501'; end if;
  perform public._rank_roll();
  if p_level in ('Kana', 'N5', 'N4', 'N3', 'N2') then
    update public.rank_players r set level = p_level where r.user_id = v_uid and r.level <> p_level;
  end if;
  select * into v_player from public.rank_players r where r.user_id = v_uid;

  if v_player.active and not v_player.hidden then
    select m.group_no into v_group from public.rank_members m where m.week = v_week and m.user_id = v_uid;
    if v_group is null then
      perform pg_catalog.pg_advisory_xact_lock(7220150000);
      select g.group_no into v_group from (
        select m.group_no, count(*) as n from public.rank_members m where m.week = v_week group by m.group_no
      ) g where g.n < 30 order by g.n, g.group_no limit 1;
      if v_group is null then
        select coalesce(max(m.group_no), 0) + 1 into v_group from public.rank_members m where m.week = v_week;
      end if;
      insert into public.rank_members (week, user_id, group_no) values (v_week, v_uid, v_group)
      on conflict do nothing;
    end if;

    select coalesce(pg_catalog.jsonb_agg(q.item order by q.xp desc, q.name), '[]'::jsonb) into v_rows
    from (
      select r.name, public._rank_xp(p.history, v_week) as xp,
        pg_catalog.jsonb_build_object(
          'me', r.user_id = v_uid,
          'name', r.name,
          'cat', case when public._rank_text_ok(p.settings ->> 'catName')
            and pg_catalog.char_length(p.settings ->> 'catName') <= 14 then p.settings ->> 'catName' end,
          'mascot', p.mascot,
          'look', p.settings -> 'look',
          'wear', p.closet -> 'wear',
          'level', r.level,
          'xp', public._rank_xp(p.history, v_week),
          'plan', public._rank_plan(r.user_id),
          'champion', exists (
            select 1 from public.rank_members c
            where c.week = v_week - 7 and c.user_id = r.user_id and c.place = 1 and c.koban > 0
          )
        ) as item
      from public.rank_members m
      join public.rank_players r on r.user_id = m.user_id and r.active and not r.hidden
      join public.profiles p on p.id = m.user_id
      where m.week = v_week and m.group_no = v_group
    ) q;
  end if;

  return pg_catalog.jsonb_build_object(
    'week', v_week,
    'endsAt', pg_catalog.timezone('Asia/Jakarta', (v_week + 7)::timestamp),
    'name', case when v_player.active then v_player.name end,
    'hidden', coalesce(v_player.hidden, false),
    'rows', v_rows,
    -- Hadiah empat minggu terakhir. Aplikasi mengklaimnya sekali per minggu lewat kunci klaim di lemari.
    'prizes', (
      select coalesce(pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object('week', m.week, 'place', m.place, 'koban', m.koban) order by m.week
      ), '[]'::jsonb)
      from public.rank_members m
      where m.user_id = v_uid and m.koban > 0 and m.week >= v_week - 28
    )
  );
end;
$$;

-- Ikut Peringkat atau ganti nama tampilan.
create function public.rank_join(p_name text, p_level text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_name text := pg_catalog.btrim(pg_catalog.regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g'));
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if pg_catalog.char_length(v_name) not between 2 and 10 or not public._rank_text_ok(v_name) then raise exception 'invalid name' using errcode = '22023'; end if;
  insert into public.rank_players (user_id, name) values (auth.uid(), v_name)
  on conflict (user_id) do update set name = excluded.name, active = true;
  return public.rank_state(p_level);
end;
$$;

-- Berhenti ikut: langsung hilang dari papan. Barisnya disimpan supaya status sembunyi dari admin tidak bisa dihapus.
create function public.rank_leave()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.rank_players r set active = false where r.user_id = auth.uid();
  delete from public.rank_members m where m.user_id = auth.uid() and m.week = public._rank_week();
$$;

-- Admin: peserta minggu ini, XP tertinggi dulu. `peak` XP mentah tertinggi dalam sehari, untuk melihat angka janggal.
create function public.admin_rank()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_week date := public._rank_week();
begin
  perform public._admin_assert();
  perform public._rank_roll();
  return pg_catalog.jsonb_build_object(
    'week', v_week,
    'players', (select count(*) from public.rank_players r where r.active),
    'hidden', (select count(*) from public.rank_players r where r.hidden),
    'groups', (select count(distinct m.group_no) from public.rank_members m where m.week = v_week),
    'rows', (
      select coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(q) order by q.hidden desc, q.xp desc, q.name), '[]'::jsonb)
      from (
        select r.ref, r.name, p.settings ->> 'catName' as cat, r.level, r.hidden, m.group_no as "group",
          public._rank_xp(p.history, v_week) as xp,
          (
            select coalesce(max((p.history -> (v_week + d)::text ->> 'xp')::numeric), 0)
            from pg_catalog.generate_series(0, 6) d
            where pg_catalog.jsonb_typeof(p.history -> (v_week + d)::text -> 'xp') = 'number'
          ) as peak
        from public.rank_players r
        join public.profiles p on p.id = r.user_id
        left join public.rank_members m on m.user_id = r.user_id and m.week = v_week
        where r.hidden or m.user_id is not null
        order by r.hidden desc, xp desc
        limit 200
      ) q
    )
  );
end;
$$;

create function public.admin_rank_hide(p_ref uuid, p_hidden boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  update public.rank_players r set hidden = coalesce(p_hidden, true) where r.ref = p_ref;
end;
$$;

revoke all on function public._rank_week() from public, anon, authenticated;
revoke all on function public._rank_xp(jsonb, date) from public, anon, authenticated;
revoke all on function public._rank_text_ok(text) from public, anon, authenticated;
revoke all on function public._rank_plan(uuid) from public, anon, authenticated;
revoke all on function public._rank_roll() from public, anon, authenticated;
revoke all on function public.rank_state(text) from public, anon;
revoke all on function public.rank_join(text, text) from public, anon;
revoke all on function public.rank_leave() from public, anon;
revoke all on function public.admin_rank() from public, anon;
revoke all on function public.admin_rank_hide(uuid, boolean) from public, anon;
grant execute on function public.rank_state(text) to authenticated;
grant execute on function public.rank_join(text, text) to authenticated;
grant execute on function public.rank_leave() to authenticated;
grant execute on function public.admin_rank() to authenticated;
grant execute on function public.admin_rank_hide(uuid, boolean) to authenticated;

comment on table public.rank_players is 'Akun yang ikut Peringkat dengan nama tampilan pilihannya; ditulis hanya lewat rank_join, rank_leave, dan admin_rank_hide. Terhapus bersama akunnya.';
