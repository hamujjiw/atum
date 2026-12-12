-- Tabel pendukung Dashboard Admin (dashboard.atum.pet).
-- Seluruh tabel di sini bersifat append-only dari sisi pencatatan dan dibaca khusus admin melalui fungsi
-- baca saja (migrasi 20261212120100_dashboard_admin_rpcs.sql). Skema tabel produksi yang sudah ada
-- (profiles, progress, srs, admins, content_reports, feedback) dan kebijakan RLS-nya tidak diubah.

-- 1. Riwayat login akun (diisi otomatis lewat trigger saat auth.users.last_sign_in_at berubah).
create table public.login_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null default 'email' check (provider in ('google', 'email', 'other')),
  logged_in_at timestamptz not null default now()
);

alter table public.login_events enable row level security;

create index login_events_at_idx on public.login_events (logged_in_at desc);
create index login_events_user_at_idx on public.login_events (user_id, logged_in_at desc);

create function public.record_login_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  raw_provider text;
  norm_provider text;
begin
  if new.last_sign_in_at is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.last_sign_in_at is not distinct from new.last_sign_in_at then
    return new;
  end if;

  raw_provider := lower(coalesce(new.raw_app_meta_data ->> 'provider', 'email'));
  norm_provider := case
    when raw_provider in ('google', 'email') then raw_provider
    else 'other'
  end;

  -- Pencatatan statistik tidak boleh menggagalkan login: error apa pun di sini ditelan.
  begin
    insert into public.login_events (user_id, provider, logged_in_at)
    values (new.id, norm_provider, new.last_sign_in_at);
  exception when others then
    null;
  end;

  return new;
end;
$$;

revoke all on function public.record_login_event() from public, anon, authenticated;

create trigger auth_users_record_login
  after insert or update of last_sign_in_at on auth.users
  for each row execute function public.record_login_event();

comment on table public.login_events is 'Riwayat waktu masuk akun tanpa data pribadi; dibaca khusus admin lewat RPC.';

-- 2. Catatan dukungan Saweria (diisi oleh webhook Edge Function atau skrip impor CSV pemilik).
create table public.saweria_donations (
  id bigint generated always as identity primary key,
  saweria_id text not null unique check (char_length(saweria_id) between 1 and 120),
  supporter_label text not null default 'Anonim' check (char_length(supporter_label) <= 80),
  amount_raw integer not null check (amount_raw >= 0),
  amount_net integer not null check (amount_net >= 0),
  currency text not null default 'IDR' check (char_length(currency) <= 8),
  message text not null default '' check (char_length(message) <= 500),
  donated_at timestamptz not null,
  source text not null default 'webhook' check (source in ('webhook', 'csv')),
  created_at timestamptz not null default now()
);

alter table public.saweria_donations enable row level security;

create index saweria_donations_at_idx on public.saweria_donations (donated_at desc);

comment on table public.saweria_donations is 'Ringkasan dukungan Saweria tanpa email mentah; hanya ditulis webhook/impor pemilik dan dibaca admin.';

-- 3. Catatan unduhan Buku Paw PDF (pengguna masuk hanya boleh menambah catatan unduhannya sendiri).
create table public.buku_paw_downloads (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  paw_id text not null check (paw_id ~ '^paw-\d{2,3}$'),
  created_at timestamptz not null default now()
);

alter table public.buku_paw_downloads enable row level security;

create policy "Pengguna mencatat unduhan Buku Paw miliknya" on public.buku_paw_downloads
  for insert to authenticated with check ((select auth.uid()) = user_id);

create function public.limit_buku_paw_downloads()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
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

create trigger buku_paw_downloads_limit
  before insert on public.buku_paw_downloads
  for each row execute function public.limit_buku_paw_downloads();

create index buku_paw_downloads_created_idx on public.buku_paw_downloads (created_at desc);
create index buku_paw_downloads_paw_idx on public.buku_paw_downloads (paw_id, created_at desc);

comment on table public.buku_paw_downloads is 'Jumlah unduhan PDF Buku Paw per akun; hanya bisa ditambah oleh pemiliknya dan dibaca admin lewat RPC.';

-- 4. Catatan error klien ringan tanpa data pribadi (tanpa user_id, email, maupun IP), hanya dari akun yang masuk.
create table public.client_errors (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('error', 'unhandledrejection', 'preload', 'sync')),
  message text not null check (char_length(message) between 1 and 300),
  route text not null default '' check (char_length(route) <= 120),
  app_version text not null default '' check (char_length(app_version) <= 20),
  created_at timestamptz not null default now()
);

alter table public.client_errors enable row level security;

create policy "Aplikasi mencatat error klien tanpa identitas" on public.client_errors
  for insert to authenticated with check (true);

create function public.limit_client_errors()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (
    select count(*) from public.client_errors
    where created_at > now() - interval '10 minutes'
  ) >= 120 then
    raise exception 'error log rate limited' using errcode = '54000';
  end if;
  return new;
end;
$$;

revoke all on function public.limit_client_errors() from public, anon, authenticated;

create trigger client_errors_limit
  before insert on public.client_errors
  for each row execute function public.limit_client_errors();

create index client_errors_created_idx on public.client_errors (created_at desc);

comment on table public.client_errors is 'Error runtime klien tanpa PII untuk tab Kesehatan Dashboard Admin.';
