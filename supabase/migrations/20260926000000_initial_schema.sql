-- Skema awal atum untuk Fase 2. Tiga tabel mengikuti tiga dokumen di Catatan Fase 2 Bagian 5
-- (users, progress, srs). Isinya jsonb dengan bentuk yang sama seperti di aplikasi, supaya cukup
-- mengganti implementasi progressService. Setiap pengguna, termasuk tamu anonim, hanya bisa
-- membaca dan menulis barisnya sendiri.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  provider text check (provider in ('google', 'email')),
  content_version integer not null default 1,
  mascot text not null default 'atum' check (mascot in ('atum', 'miko', 'ace')),
  onboarding jsonb,
  settings jsonb not null default '{}'::jsonb,
  stats jsonb not null default '{}'::jsonb,
  history jsonb not null default '{}'::jsonb,
  badges jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  lessons jsonb not null default '{}'::jsonb,
  units jsonb not null default '{}'::jsonb,
  placement jsonb,
  guest_lesson_used boolean not null default false,
  last_accuracy real check (last_accuracy between 0 and 1),
  updated_at timestamptz not null default now()
);

create table public.srs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  items jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Dokumen users/{uid}: profil, onboarding, pengaturan, statistik, riwayat 30 hari, lencana.';
comment on table public.progress is 'Dokumen users/{uid}/state/progress: pelajaran, unit, penempatan.';
comment on table public.srs is 'Dokumen users/{uid}/state/srs: level ulangan tiap butir.';

create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger progress_touch before update on public.progress
  for each row execute function public.touch_updated_at();
create trigger srs_touch before update on public.srs
  for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.srs enable row level security;

create policy "Pengguna membaca profilnya sendiri" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Pengguna membuat profilnya sendiri" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Pengguna mengubah profilnya sendiri" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Pengguna menghapus profilnya sendiri" on public.profiles
  for delete to authenticated using ((select auth.uid()) = id);

create policy "Pengguna membaca progresnya sendiri" on public.progress
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Pengguna membuat progresnya sendiri" on public.progress
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Pengguna mengubah progresnya sendiri" on public.progress
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Pengguna menghapus progresnya sendiri" on public.progress
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "Pengguna membaca ulangannya sendiri" on public.srs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Pengguna membuat ulangannya sendiri" on public.srs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Pengguna mengubah ulangannya sendiri" on public.srs
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Pengguna menghapus ulangannya sendiri" on public.srs
  for delete to authenticated using ((select auth.uid()) = user_id);
