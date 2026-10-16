-- Akun admin: semua pelajaran, ulangan, ujian, dan obrolan terbuka, serta menu demo tampil di aplikasi.
-- Pengguna hanya bisa membaca barisnya sendiri; menambah admin hanya lewat SQL di dasbor (tanpa kebijakan
-- insert, update, atau delete), jadi tidak ada yang bisa menjadikan dirinya admin dari aplikasi.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;

create policy "admin membaca barisnya sendiri"
  on public.admins for select
  to authenticated
  using ((select auth.uid()) = user_id);

comment on table public.admins is 'Akun dengan akses penuh untuk memeriksa isi aplikasi.';
