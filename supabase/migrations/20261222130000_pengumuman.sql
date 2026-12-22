-- Popup pengumuman dari Dashboard admin (keputusan pemilik, 22 Desember 2026): enam jenis, untuk akun masuk saja,
-- paling banyak satu popup per hari dan promo satu kali per minggu, sekali per akun. Isinya ikut jawaban `sync_pull`,
-- jadi tidak menambah permintaan. Butuh 20261222120000_sinkron_satu_panggilan.sql.

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('info', 'event', 'promo', 'penting', 'polling', 'terima-kasih')),
  title_id text not null check (char_length(title_id) between 1 and 50),
  title_en text not null check (char_length(title_en) between 1 and 50),
  body_id text not null check (char_length(body_id) between 1 and 160),
  body_en text not null check (char_length(body_en) between 1 and 160),
  cta_id text check (char_length(cta_id) between 1 and 24),
  cta_en text check (char_length(cta_en) between 1 and 24),
  -- Hanya halaman di dalam aplikasi, bukan alamat luar.
  cta_path text check (cta_path ~ '^/([a-z0-9][a-z0-9/?=-]*)?$'),
  -- Pilihan polling: [{"id": "...", "en": "..."}].
  options jsonb,
  audience text not null check (audience in ('semua', 'kana', 'lewat-paw-25', 'akun')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check ((cta_id is null) = (cta_path is null) and (cta_en is null) = (cta_path is null)),
  check (
    case when kind = 'polling'
      then options is not null and jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 4
      else options is null
    end
  )
);

-- Akun tujuan untuk `audience = 'akun'` (misalnya ucapan terima kasih).
create table public.announcement_targets (
  announcement_id uuid not null references public.announcements (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  primary key (announcement_id, user_id)
);

-- Satu baris per akun yang sudah menutup popupnya; sekaligus jawaban pollingnya.
create table public.announcement_receipts (
  announcement_id uuid not null references public.announcements (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  cta boolean not null default false,
  answer smallint check (answer between 0 and 3),
  created_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);
create index announcement_receipts_user_idx on public.announcement_receipts (user_id, created_at);
create index announcement_targets_user_idx on public.announcement_targets (user_id);

alter table public.announcements enable row level security;
alter table public.announcement_targets enable row level security;
alter table public.announcement_receipts enable row level security;
revoke all on table public.announcements, public.announcement_targets, public.announcement_receipts
  from public, anon, authenticated;

-- Pengumuman berikutnya untuk akun yang memanggil, atau null. Penting didahulukan, lalu yang mulai paling awal.
create function public.announcement_pending()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select pg_catalog.jsonb_build_object(
    'id', a.id,
    'kind', a.kind,
    'title', pg_catalog.jsonb_build_object('id', a.title_id, 'en', a.title_en),
    'body', pg_catalog.jsonb_build_object('id', a.body_id, 'en', a.body_en),
    'cta', case when a.cta_path is null then null else pg_catalog.jsonb_build_object(
      'label', pg_catalog.jsonb_build_object('id', a.cta_id, 'en', a.cta_en), 'path', a.cta_path) end,
    'options', a.options
  )
  from public.announcements a
  where auth.uid() is not null
    and a.active
    and pg_catalog.now() >= a.starts_at
    and pg_catalog.now() < a.ends_at
    and not exists (
      select 1 from public.announcement_receipts r where r.announcement_id = a.id and r.user_id = auth.uid()
    )
    -- Satu popup per hari (WIB).
    and not exists (
      select 1 from public.announcement_receipts r
      where r.user_id = auth.uid()
        and r.created_at >= pg_catalog.date_trunc('day', pg_catalog.now(), 'Asia/Jakarta')
    )
    and (a.kind <> 'promo' or not exists (
      select 1 from public.announcement_receipts r
      join public.announcements p on p.id = r.announcement_id
      where r.user_id = auth.uid() and p.kind = 'promo' and r.created_at > pg_catalog.now() - interval '7 days'
    ))
    and case a.audience
      when 'semua' then true
      when 'kana' then not exists (
        select 1 from public.profiles p where p.id = auth.uid() and p.badges ? 'penakluk-kana'
      )
      when 'lewat-paw-25' then exists (
        select 1 from public.progress g, pg_catalog.jsonb_object_keys(g.lessons) k
        where g.user_id = auth.uid()
          and k ~ '^paw-[0-9]{2,3}:'
          and pg_catalog.substring(k, '^paw-([0-9]{2,3}):')::int > 25
      )
      else exists (
        select 1 from public.announcement_targets t where t.announcement_id = a.id and t.user_id = auth.uid()
      )
    end
  order by (a.kind = 'penting') desc, a.starts_at, a.id
  limit 1;
$$;

-- Popup ditutup, tombolnya diketuk, atau pollingnya dijawab. Kiriman kedua untuk akun yang sama diabaikan.
create function public.announcement_done(p_id uuid, p_cta boolean default false, p_answer integer default null)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.announcement_receipts (announcement_id, user_id, cta, answer)
  select a.id, auth.uid(), coalesce(p_cta, false),
    case when a.kind = 'polling' and p_answer between 0 and pg_catalog.jsonb_array_length(a.options) - 1
      then p_answer end
  from public.announcements a
  where a.id = p_id and auth.uid() is not null and pg_catalog.now() >= a.starts_at
    and (a.audience <> 'akun' or exists (
      select 1 from public.announcement_targets t where t.announcement_id = a.id and t.user_id = auth.uid()
    ))
  on conflict do nothing;
$$;

-- `sync_pull` yang sama, ditambah pengumuman untuk akun ini.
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
    'announcement', case when p_uid = auth.uid() then public.announcement_pending() end
  );
$$;

-- Admin: daftar pengumuman dengan jumlah agregat, tanpa ID atau email akun.
create function public.admin_announcements()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  return (
    select coalesce(pg_catalog.jsonb_agg(row_to_json(x)::jsonb order by x."createdAt" desc), '[]'::jsonb)
    from (
      select a.id, a.kind, a.title_id as "titleId", a.audience, a.starts_at as "startsAt", a.ends_at as "endsAt",
        a.active, a.created_at as "createdAt", a.options,
        case when not a.active then 'mati' when pg_catalog.now() < a.starts_at then 'nanti'
          when pg_catalog.now() < a.ends_at then 'tayang' else 'selesai' end as status,
        (select count(*)::int from public.announcement_targets t where t.announcement_id = a.id) as targets,
        (select count(*)::int from public.announcement_receipts r where r.announcement_id = a.id) as seen,
        (select count(*)::int from public.announcement_receipts r where r.announcement_id = a.id and r.cta) as taps,
        (select coalesce(pg_catalog.jsonb_object_agg(q.answer, q.n), '{}'::jsonb) from (
          select r.answer, count(*)::int as n from public.announcement_receipts r
          where r.announcement_id = a.id and r.answer is not null group by r.answer
        ) q) as answers
      from public.announcements a
      order by a.created_at desc
      limit 100
    ) x
  );
end;
$$;

-- Admin: buat pengumuman. `p_emails` hanya dicocokkan ke akun lalu dibuang; jawabannya jumlah akun yang cocok.
create function public.admin_create_announcement(p jsonb, p_emails text[] default '{}')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
  matched integer := 0;
begin
  perform public._admin_assert();
  insert into public.announcements (
    kind, title_id, title_en, body_id, body_en, cta_id, cta_en, cta_path, options, audience, starts_at, ends_at
  ) values (
    p ->> 'kind', p ->> 'titleId', p ->> 'titleEn', p ->> 'bodyId', p ->> 'bodyEn', p ->> 'ctaId', p ->> 'ctaEn',
    p ->> 'ctaPath', case when pg_catalog.jsonb_typeof(p -> 'options') = 'array' then p -> 'options' end,
    p ->> 'audience', (p ->> 'startsAt')::timestamptz, (p ->> 'endsAt')::timestamptz
  ) returning id into new_id;
  if p ->> 'audience' = 'akun' then
    insert into public.announcement_targets (announcement_id, user_id)
    select distinct new_id, u.id from auth.users u
    where pg_catalog.lower(u.email) in (select pg_catalog.lower(pg_catalog.btrim(e)) from pg_catalog.unnest(p_emails) e);
    get diagnostics matched = row_count;
    if matched = 0 then
      raise exception 'no matching account' using errcode = '22023';
    end if;
  end if;
  return matched;
end;
$$;

-- Admin: tombol matikan dan nyalakan lagi.
create function public.admin_set_announcement_active(p_id uuid, p_active boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  update public.announcements set active = p_active where id = p_id;
end;
$$;

revoke all on function public.announcement_pending() from public, anon;
revoke all on function public.announcement_done(uuid, boolean, integer) from public, anon;
revoke all on function public.admin_announcements() from public, anon;
revoke all on function public.admin_create_announcement(jsonb, text[]) from public, anon;
revoke all on function public.admin_set_announcement_active(uuid, boolean) from public, anon;
grant execute on function public.announcement_pending() to authenticated;
grant execute on function public.announcement_done(uuid, boolean, integer) to authenticated;
grant execute on function public.admin_announcements() to authenticated;
grant execute on function public.admin_create_announcement(jsonb, text[]) to authenticated;
grant execute on function public.admin_set_announcement_active(uuid, boolean) to authenticated;

comment on table public.announcements is 'Popup pengumuman dari Dashboard admin; dibaca akun lewat sync_pull, ditulis admin lewat admin_create_announcement.';
comment on table public.announcement_receipts is 'Akun yang sudah menutup popup pengumuman, dengan jawaban polling bila ada; ikut terhapus bersama akunnya.';
