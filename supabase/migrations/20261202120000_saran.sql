-- Saran dan kritik dari pengaturan, terkirim langsung dari aplikasi (keputusan pemilik, 2 Desember 2026).
-- Siapa pun boleh MENAMBAH baris (tamu tanpa user_id, pengguna masuk dengan user_id miliknya); tidak ada select,
-- update, atau delete untuk pengguna. Admin membaca lewat dasbor Supabase.

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  note text not null check (char_length(note) between 1 and 1000),
  app_version text not null default '' check (char_length(app_version) <= 20),
  locale text not null default 'id' check (locale in ('id', 'en')),
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;

create policy "Tamu menambah saran tanpa akun" on public.feedback
  for insert to anon with check (user_id is null);

create policy "Pengguna menambah saran miliknya sendiri" on public.feedback
  for insert to authenticated with check (user_id is null or (select auth.uid()) = user_id);

-- Pembatas kasar: satu akun paling banyak 10 saran per jam, semua tamu bersama paling banyak 100 per jam.
create function public.limit_feedback()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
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

create trigger feedback_limit before insert on public.feedback
  for each row execute function public.limit_feedback();

create index feedback_created_idx on public.feedback (created_at desc);

comment on table public.feedback is 'Saran dan kritik pengguna; hanya bisa ditambah, dibaca admin lewat dasbor.';
