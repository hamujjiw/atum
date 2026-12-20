-- Polling "langkah berikutnya" juga untuk akun yang belum selesai kana, dengan level `Kana`
-- (keputusan pemilik, 20 Desember 2026: mayoritas pengguna masih di kana).

alter table public.poll_answers drop constraint if exists poll_answers_level_check;
alter table public.poll_answers
  add constraint poll_answers_level_check check (level in ('Kana', 'N5', 'N4', 'N3', 'N2'));

drop policy if exists "Pengguna menambah jawaban polling miliknya sekali" on public.poll_answers;

create policy "Pengguna menambah jawaban polling miliknya sekali" on public.poll_answers
  for insert to authenticated
  with check (user_id = (select auth.uid()) and public._poll_open(poll));

create or replace function public.poll_pending(p_slug text)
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

drop function if exists public._poll_kana_done();
