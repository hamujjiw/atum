-- Polling sekali isi "langkah berikutnya" (keputusan pemilik, 20 Desember 2026): fitur berikutnya, harga wajar
-- per level (sekali bayar), dan minat latihan ngobrol. Hanya pengguna masuk yang sudah selesai kana; satu jawaban
-- per akun per polling. Jendela buka (sekitar 2 minggu) diatur pemilik lewat admin_set_poll_window; selama
-- starts_at atau ends_at kosong, polling tertutup.
-- PERLU IZIN PEMILIK sebelum dijalankan di produksi.

create table public.poll_windows (
  slug text primary key check (slug ~ '^[a-z0-9-]{1,40}$'),
  starts_at timestamptz,
  ends_at timestamptz,
  updated_at timestamptz not null default now(),
  check (starts_at is null or ends_at is null or ends_at > starts_at)
);

alter table public.poll_windows enable row level security;
revoke all on table public.poll_windows from public, anon, authenticated;

comment on table public.poll_windows is 'Jendela buka polling; dibaca lewat poll_pending, diubah admin lewat admin_set_poll_window.';

insert into public.poll_windows (slug) values ('langkah-2026-12') on conflict (slug) do nothing;

create table public.poll_answers (
  id uuid primary key default gen_random_uuid(),
  poll text not null references public.poll_windows (slug),
  -- Hapus akun tidak menghapus jawaban; ID akun dikosongkan.
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  feature text not null
    check (feature in ('ngobrol', 'pelafalan', 'n2', 'latsol', 'belum-tahu', 'lainnya')),
  feature_other text not null default '' check (char_length(feature_other) <= 120),
  price text not null check (price in ('lt25', '25-50', '50-75', 'gt75', 'gratis')),
  chat text not null check (chat in ('harian', 'mingguan', 'sesekali', 'tidak')),
  note text not null default '' check (char_length(note) <= 500),
  level text not null check (level in ('N5', 'N4', 'N3', 'N2')),
  last_paw text check (last_paw is null or last_paw ~ '^paw-\d{2,3}$'),
  streak integer not null default 0 check (streak between 0 and 100000),
  locale text not null default 'id' check (locale in ('id', 'en')),
  app_version text not null default '' check (char_length(app_version) <= 20),
  created_at timestamptz not null default now(),
  unique (poll, user_id)
);

alter table public.poll_answers enable row level security;
revoke all on table public.poll_answers from public, anon, authenticated;
grant insert (poll, feature, feature_other, price, chat, note, level, last_paw, streak, locale, app_version)
  on table public.poll_answers to authenticated;

-- Polling sedang buka menurut jam server.
create function public._poll_open(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.poll_windows w
    where w.slug = p_slug
      and w.starts_at is not null
      and w.ends_at is not null
      and now() >= w.starts_at
      and now() < w.ends_at
  );
$$;

revoke all on function public._poll_open(text) from public, anon;
grant execute on function public._poll_open(text) to authenticated;

-- Pengguna hanya bisa menambah jawabannya sendiri, sekali (unique poll + user_id), selama polling buka.
-- Tidak ada select, update, atau delete untuk pengguna.
create policy "Pengguna menambah jawaban polling miliknya sekali" on public.poll_answers
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public._poll_open(poll));

-- Apakah polling perlu ditampilkan ke akun ini: buka dan belum dijawab.
create function public.poll_pending(p_slug text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and public._poll_open(p_slug)
    and not exists (
      select 1 from public.poll_answers a where a.poll = p_slug and a.user_id = auth.uid()
    );
$$;

revoke all on function public.poll_pending(text) from public, anon;
grant execute on function public.poll_pending(text) to authenticated;

-- Admin: atur jendela buka.
create function public.admin_set_poll_window(p_slug text, p_starts_at timestamptz, p_ends_at timestamptz)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();
  if p_starts_at is not null and p_ends_at is not null and p_ends_at <= p_starts_at then
    raise exception 'ends_at must be after starts_at' using errcode = '22023';
  end if;
  update public.poll_windows
    set starts_at = p_starts_at, ends_at = p_ends_at, updated_at = now()
    where slug = p_slug;
  if not found then
    raise exception 'unknown poll' using errcode = '22023';
  end if;
end;
$$;

revoke all on function public.admin_set_poll_window(text, timestamptz, timestamptz) from public, anon;
grant execute on function public.admin_set_poll_window(text, timestamptz, timestamptz) to authenticated;

-- Admin: jumlah jawaban per pilihan dipisah per level, plus isian bebas terpisah (tanpa ID akun).
create function public.admin_dash_poll(p_slug text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  perform public._admin_assert();

  return (
    with answers as (
      select * from public.poll_answers where poll = p_slug
    ),
    counts as (
      select 'feature' as question, feature as option, level from answers
      union all
      select 'price', price, level from answers
      union all
      select 'chat', chat, level from answers
    )
    select jsonb_build_object(
      'generated', now(),
      'slug', p_slug,
      'startsAt', (select starts_at from public.poll_windows where slug = p_slug),
      'endsAt', (select ends_at from public.poll_windows where slug = p_slug),
      'total', (select count(*)::int from answers),
      'byLevel', (
        select coalesce(jsonb_object_agg(level, n), '{}'::jsonb)
        from (select level, count(*)::int as n from answers group by level) l
      ),
      'counts', (
        select coalesce(jsonb_agg(
          jsonb_build_object('question', question, 'option', option, 'level', level, 'count', n)
        ), '[]'::jsonb)
        from (
          select question, option, level, count(*)::int as n
          from counts group by question, option, level
        ) c
      ),
      'texts', (
        select coalesce(jsonb_agg(
          jsonb_build_object(
            'createdAt', created_at,
            'level', level,
            'locale', locale,
            'kind', kind,
            'text', body
          )
          order by created_at desc
        ), '[]'::jsonb)
        from (
          select created_at, level, locale, 'lainnya' as kind, feature_other as body
          from answers where feature_other <> ''
          union all
          select created_at, level, locale, 'pesan', note from answers where note <> ''
        ) x
      )
    )
  );
end;
$$;

revoke all on function public.admin_dash_poll(text) from public, anon;
grant execute on function public.admin_dash_poll(text) to authenticated;

comment on table public.poll_answers is 'Jawaban polling sekali isi per akun; hanya bisa ditambah pemiliknya, dibaca admin lewat admin_dash_poll.';
