-- Laporan soal dari pengguna (terjemahan aneh, furigana salah, suara terpotong, jawaban benar ditolak).
-- Pengguna yang masuk hanya boleh MENAMBAH baris miliknya sendiri; tidak ada select, update, atau delete untuk
-- pengguna, jadi laporan orang lain tidak bisa dibaca dan laporan sendiri tidak bisa diubah. Admin membaca lewat
-- dasbor Supabase.

create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null check (char_length(question_id) <= 120),
  question_text text not null default '' check (char_length(question_text) <= 300),
  context text not null default '' check (char_length(context) <= 200),
  kind text not null check (kind in ('translation', 'furigana', 'audio', 'answer', 'other')),
  note text not null default '' check (char_length(note) <= 500),
  app_version text not null default '' check (char_length(app_version) <= 20),
  locale text not null default 'id' check (locale in ('id', 'en')),
  created_at timestamptz not null default now()
);

alter table public.content_reports enable row level security;

create policy "Pengguna menambah laporan miliknya sendiri" on public.content_reports
  for insert to authenticated with check ((select auth.uid()) = user_id);

-- Pembatas kasar supaya satu akun tidak membanjiri tabel: paling banyak 30 laporan per jam.
create function public.limit_content_reports()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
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

create trigger content_reports_limit before insert on public.content_reports
  for each row execute function public.limit_content_reports();

create index content_reports_created_idx on public.content_reports (created_at desc);

comment on table public.content_reports is 'Laporan soal dari pengguna; hanya bisa ditambah oleh pemiliknya, dibaca admin lewat dasbor.';
